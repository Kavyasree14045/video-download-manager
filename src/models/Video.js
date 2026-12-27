const mongoose = require("mongoose");
const videoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  category: { type: String, default: "General" },
  duration: { type: String, default: "—" },
  thumbnail: { type: String, default: "" },
  // Demo videos point to a CC0 sample. For production, store files in private object storage.
  sourceUrl: { type: String, required: true },
  isPublished: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("Video", videoSchema);
