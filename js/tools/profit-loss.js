import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, bindModes, money, clean } from "../core/ui.js";

const MODES = {
  profit: { a: "Cost price (₹)", b: "Selling price (₹)", pa: "e.g. 800", pb: "e.g. 1000" },
  sell: { a: "Cost price (₹)", b: "Profit % (use a minus for loss)", pa: "e.g. 800", pb: "e.g. 20" },
  discount: { a: "Marked price (₹)", b: "Discount (%)", pa: "e.g. 2500", pb: "e.g. 30" }
};

export default {
  id: "profit-loss",
  name: "Profit, Loss and Discount",
  icon: "🏷️",
  category: "Finance",
  audience: ["professional", "school"],
  description: "Work out profit or loss percentage, selling price from a target profit, and the final price after a discount.",
  short: "Profit or loss percentage, selling price and discounts.",
  instructions: "Choose what you need, then enter the two values. For a loss in the second mode, enter the percentage with a minus sign.",
  fields: `
      ${selectField("plMode", "I want to find", [["profit", "Profit or loss from cost and selling price"], ["sell", "Selling price from cost and profit %"], ["discount", "Final price after a discount"]], "profit")}
      ${numberField("plA", "Cost price (₹)", "e.g. 800", { step: "any" })}
      ${numberField("plB", "Selling price (₹)", "e.g. 1000", { step: "any" })}
      ${actions("Calculate")}
    `,
  live: { watch: ["plMode", "plA", "plB"], require: ["plA", "plB"] },
  calculate() {
    const mode = $("plMode").value, a = Number($("plA").value), b = Number($("plB").value);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0) return fail("Enter both values. Prices cannot be negative.");

    if (mode === "profit") {
      if (a === 0 || b < 0) return fail("Cost price must be above zero and selling price cannot be negative.");
      const diff = b - a, pct = clean(Math.abs(diff) / a * 100, 6);
      const word = diff > 0 ? "Profit" : diff < 0 ? "Loss" : "No profit, no loss";
      return { label: word, main: diff === 0 ? "0%" : pct + "%", rows: [["Cost price", money(a)], ["Selling price", money(b)], [diff >= 0 ? "Profit" : "Loss", money(Math.abs(diff))]], copy: `${word}: ${money(Math.abs(diff))} (${pct}%)` };
    }
    if (mode === "sell") {
      const sp = a * (1 + b / 100);
      if (sp < 0) return fail("A loss cannot be more than 100%.");
      return { label: "Selling price", main: money(sp), rows: [["Cost price", money(a)], [b >= 0 ? "Profit" : "Loss", money(Math.abs(sp - a))]], copy: `Selling price: ${money(sp)}` };
    }
    if (b > 100 || b < 0) return fail("Discount must be between 0 and 100.");
    const final = a * (1 - b / 100);
    return { label: "Price after discount", main: money(final), rows: [["Marked price", money(a)], ["You save", money(a - final)]], copy: `Final price: ${money(final)} (you save ${money(a - final)})` };
  },
  mount() {
    bindModes({ select: "plMode", inputA: "plA", inputB: "plB", modes: MODES });
    $("reset").addEventListener("click", () => setTimeout(() => $("plMode").dispatchEvent(new Event("change")), 0));
  }
};
