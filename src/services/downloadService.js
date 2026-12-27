const DailyUsage = require("../models/DailyUsage");
const Download = require("../models/Download");
const { getPlan } = require("../config/plans");
const { utcDateKey } = require("../utils/date");

class LimitReachedError extends Error {
  constructor(limit, used) {
    super(`Daily download limit reached (${used}/${limit}). Try again after the daily reset or upgrade your plan.`);
    this.statusCode = 429;
    this.limit = limit;
    this.used = used;
  }
}

/*
 * Atomically reserves one daily slot. The unique user+date index and conditional
 * findOneAndUpdate prevent concurrent requests from exceeding the configured limit.
 */
async function reserveDailySlot(userId, planKey, now = new Date()) {
  const plan = getPlan(planKey);
  const dateKey = utcDateKey(now);

  for (let attempt = 0; attempt < 3; attempt++) {
    const updated = await DailyUsage.findOneAndUpdate(
      { user: userId, dateKey, count: { $lt: plan.dailyLimit } },
      { $inc: { count: 1 } },
      { new: true }
    );
    if (updated) return { usage: updated, plan, dateKey };

    const existing = await DailyUsage.findOne({ user: userId, dateKey });
    if (existing) throw new LimitReachedError(plan.dailyLimit, existing.count);

    try {
      const created = await DailyUsage.create({ user: userId, dateKey, count: 1 });
      return { usage: created, plan, dateKey };
    } catch (error) {
      // Another simultaneous first request may have created the unique row.
      if (error.code !== 11000) throw error;
    }
  }
  throw new Error("Could not reserve a download slot. Please retry.");
}

async function createDownloadRecord({ user, video, now = new Date() }) {
  const reservation = await reserveDailySlot(user._id, user.plan, now);
  try {
    const record = await Download.create({
      user: user._id,
      video: video._id,
      userPlan: user.plan,
      downloadDate: now,
      quotaDate: reservation.dateKey
    });
    return { record, ...reservation };
  } catch (error) {
    // Release reserved slot if history write fails.
    await DailyUsage.updateOne(
      { _id: reservation.usage._id, count: { $gt: 0 } },
      { $inc: { count: -1 } }
    );
    throw error;
  }
}

module.exports = { reserveDailySlot, createDownloadRecord, LimitReachedError };
