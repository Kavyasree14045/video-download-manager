const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getPlan } = require("../config/plans");

function makeToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
function safeUser(user) {
  const plan = getPlan(user.plan);
  return { id: user._id, name: user.name, email: user.email, plan: user.plan, planLabel: plan.label, dailyLimit: plan.dailyLimit };
}
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: "Name, email and a password of at least 8 characters are required." });
    }
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "An account with this email already exists." });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: normalizedEmail, passwordHash, plan: "free" });
    res.status(201).json({ token: makeToken(user), user: safeUser(user) });
  } catch (error) { next(error); }
}
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) return res.status(401).json({ message: "Email or password is incorrect." });
    res.json({ token: makeToken(user), user: safeUser(user) });
  } catch (error) { next(error); }
}
async function me(req, res) { res.json({ user: safeUser(req.user) }); }
module.exports = { register, login, me };
