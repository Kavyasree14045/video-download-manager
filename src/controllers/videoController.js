const Video = require("../models/Video");
async function listVideos(_req, res, next) {
  try {
    const videos = await Video.find({ isPublished: true }).select("-sourceUrl").sort({ createdAt: -1 });
    res.json({ videos });
  } catch (error) { next(error); }
}
module.exports = { listVideos };
