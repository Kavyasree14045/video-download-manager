const router = require("express").Router();
const { requestDownload, serveDownload, history, usage } = require("../controllers/downloadController");
const { protect } = require("../middleware/authMiddleware");
router.post("/:videoId", protect, requestDownload);
router.get("/history", protect, history);
router.get("/usage", protect, usage);
router.get("/file/:token", serveDownload);
module.exports = router;
