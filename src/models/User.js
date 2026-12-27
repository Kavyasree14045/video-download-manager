const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  plan: { type: String, enum: ["free", "premium_basic", "premium_pro"], default: "free" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);
