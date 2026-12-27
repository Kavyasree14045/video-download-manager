const mongoose = require("mongoose");
const dailyUsageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  dateKey: { type: String, required: true },
  count: { type: Number, required: true, min: 0, default: 0 }
}, { timestamps: true });
dailyUsageSchema.index({ user: 1, dateKey: 1 }, { unique: true });
module.exports = mongoose.model("DailyUsage", dailyUsageSchema);
