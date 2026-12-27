const router = require("express").Router();
const { listVideos } = require("../controllers/videoController");
router.get("/", listVideos);
module.exports = router;
