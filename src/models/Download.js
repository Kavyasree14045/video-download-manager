const mongoose = require("mongoose");
const downloadSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
  userPlan: { type: String, required: true },
  downloadDate: { type: Date, default: Date.now, required: true },
  quotaDate: { type: String, required: true }
}, { timestamps: true });
downloadSchema.index({ user: 1, downloadDate: -1 });
module.exports = mongoose.model("Download", downloadSchema);
