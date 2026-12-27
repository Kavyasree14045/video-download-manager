// Daily quota uses UTC so every server instance applies the same reset boundary.
// Change this helper if the product needs a specific regional timezone.
function utcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
module.exports = { utcDateKey };
