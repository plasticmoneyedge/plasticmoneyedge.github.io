// The three calculators on the home page. Plain sums, tested in test.js.
(function (root) {
  const GST = 0.18;
  // Months to clear a bill with no new spending. rate = % a month. pay(balance) = that month's payment.
  function clear(bill, rate, pay) {
    let left = bill, months = 0, paid = 0;
    while (left > 0.5 && months < 1200) {
      left += left * rate / 100 * (1 + GST); // interest carries 18% GST
      const p = Math.min(left, pay(left)); left -= p; paid += p; months++;
      if (left >= bill * 3) break;
    }
    return { months, paid, extra: paid - bill, never: left > 0.5 };
  }
  // Minimum due taken as 5% of the bill, never under ₹200
  const minDue = (bill, rate) => clear(bill, rate, (b) => Math.max(200, b * 0.05));
  const fixed = (bill, rate, amt) => clear(bill, rate, () => amt);
  // No-cost EMI: the shop discounts the interest, but you still pay GST on it, the bank's fee, and often lose the reward
  function emi(price, months, rate, fee, reward) {
    const r = rate / 1200, each = price / months, loan = r ? each * (1 - Math.pow(1 + r, -months)) / r : price;
    const gst = (price - loan) * GST, fees = fee * (1 + GST), lost = price * reward / 100;
    return { gst, fees, lost, total: gst + fees + lost };
  }
  // Yearly spend at which a fee card beats your other card. Infinity when it never does
  const worth = (fee, mine, other) => (mine > other ? fee * (1 + GST) / ((mine - other) / 100) : Infinity);
  const api = { minDue, fixed, emi, worth };
  if (typeof module !== 'undefined') module.exports = api; else root.KC_TOOLS = api;
})(this);
