// Edit these values to match the internship's actual subscription plan rules.
const PLANS = {
  free: { label: "Free", dailyLimit: 1 },
  premium_basic: { label: "Premium Basic", dailyLimit: 5 },
  premium_pro: { label: "Premium Pro", dailyLimit: 20 }
};
function getPlan(planKey) {
  return PLANS[planKey] || PLANS.free;
}
module.exports = { PLANS, getPlan };
