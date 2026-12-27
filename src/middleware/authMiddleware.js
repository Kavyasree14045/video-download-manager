const jwt = require("jsonwebtoken");
const User = require("../models/User");
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Please log in to continue." });
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user || !user.isActive) return res.status(401).json({ message: "Account not available." });
    req.user = user;
    next();
  } catch (_error) {
    return res.status(401).json({ message: "Invalid or expired login session." });
  }
}
module.exports = { protect };
