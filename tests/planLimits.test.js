const test = require("node:test");
const assert = require("node:assert/strict");
const { getPlan, PLANS } = require("../src/config/plans");
const { utcDateKey } = require("../src/utils/date");

test("free plan allows one download per UTC day", () => {
  assert.equal(getPlan("free").dailyLimit, 1);
});
test("premium plans use configured limits", () => {
  assert.equal(getPlan("premium_basic").dailyLimit, 5);
  assert.equal(getPlan("premium_pro").dailyLimit, 20);
});
test("unknown plan safely falls back to free", () => {
  assert.equal(getPlan("unexpected").dailyLimit, 1);
});
test("UTC date key is stable and uses YYYY-MM-DD", () => {
  assert.equal(utcDateKey(new Date("2026-12-04T23:30:00.000Z")), "2026-12-04");
});
test("all configured plans have a positive daily limit", () => {
  for (const plan of Object.values(PLANS)) assert.ok(plan.dailyLimit > 0);
});
