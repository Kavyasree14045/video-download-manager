const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Video = require("../models/Video");
const Download = require("../models/Download");
const DailyUsage = require("../models/DailyUsage");
const { getPlan } = require("../config/plans");
const { utcDateKey } = require("../utils/date");
const { createDownloadRecord } = require("../services/downloadService");

async function requestDownload(req, res, next) {
  try {
    const video = await Video.findOne({ _id: req.params.videoId, isPublished: true });
    if (!video) return res.status(404).json({ message: "Video not found." });

    const { record, usage, plan, dateKey } = await createDownloadRecord({ user: req.user, video });
    const token = jwt.sign(
      { downloadId: record._id.toString(), userId: req.user._id.toString(), videoId: video._id.toString(), nonce: crypto.randomUUID() },
      process.env.DOWNLOAD_TOKEN_SECRET,
      { expiresIn: process.env.DOWNLOAD_TOKEN_TTL || "10m" }
    );
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.status(201).json({
      message: "Download approved. Your daily quota has been used.",
      downloadUrl: `${baseUrl}/api/downloads/file/${token}`,
      usage: { date: dateKey, used: usage.count, limit: plan.dailyLimit, remaining: Math.max(0, plan.dailyLimit - usage.count) }
    });
  } catch (error) {
    if (error.statusCode === 429) return res.status(429).json({ message: error.message, used: error.used, limit: error.limit });
    next(error);
  }
}

async function serveDownload(req, res, next) {
  try {
    const payload = jwt.verify(req.params.token, process.env.DOWNLOAD_TOKEN_SECRET);
    const record = await Download.findOne({ _id: payload.downloadId, user: payload.userId, video: payload.videoId }).populate("video");
    if (!record || !record.video || !record.video.isPublished) return res.status(404).json({ message: "Download link is invalid or expired." });
    // The destination is read from the server-side video record, never from user input.
    return res.redirect(302, record.video.sourceUrl);
  } catch (_error) {
    return res.status(401).json({ message: "Download link is invalid or expired. Request a new download." });
  }
}

async function history(req, res, next) {
  try {
    const downloads = await Download.find({ user: req.user._id })
      .populate("video", "title description category duration thumbnail")
      .sort({ downloadDate: -1 }).limit(100);
    res.json({ downloads });
  } catch (error) { next(error); }
}

async function usage(req, res, next) {
  try {
    const date = utcDateKey();
    const plan = getPlan(req.user.plan);
    const row = await DailyUsage.findOne({ user: req.user._id, dateKey: date });
    const used = row ? row.count : 0;
    res.json({ date, plan: req.user.plan, planLabel: plan.label, used, limit: plan.dailyLimit, remaining: Math.max(0, plan.dailyLimit - used) });
  } catch (error) { next(error); }
}
module.exports = { requestDownload, serveDownload, history, usage };
