require("dotenv").config();
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const { PLANS } = require("../src/config/plans");

async function run() {
  const [emailArg, planArg] = process.argv.slice(2);
  const email = String(emailArg || "").toLowerCase().trim();
  if (!email || !Object.prototype.hasOwnProperty.call(PLANS, planArg)) {
    console.error("Usage: node scripts/set-plan.js <user-email> <free|premium_basic|premium_pro>");
    process.exit(1);
  }
  await connectDB();
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { plan: planArg } },
    { new: true }
  ).select("name email plan");
  if (!user) {
    console.error("No user found for", email);
    process.exit(1);
  }
  console.log(`Updated ${user.email}: ${user.plan}`);
  process.exit(0);
}
run().catch(error => { console.error(error); process.exit(1); });
