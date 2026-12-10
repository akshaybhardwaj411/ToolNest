import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions, money } from "../core/ui.js";

export default {
  id: "sip",
  name: "SIP Calculator",
  icon: "🌱",
  category: "Finance",
  audience: ["professional"],
  description: "Estimate what a monthly SIP could grow to at an expected yearly return.",
  short: "What a monthly investment could grow to over time.",
  instructions: "Enter your monthly investment, an expected yearly return and the number of years. This is an estimate. Real returns are not guaranteed and vary every year.",
  fields: `
      ${numberField("sipAmount", "Monthly investment (₹)", "e.g. 5000", { min: 0, step: "any" })}
      ${numberField("sipRate", "Expected return (% per year)", "e.g. 12", { min: 0, step: "any" })}
      ${numberField("sipYears", "Time period (years)", "e.g. 10", { min: 0, step: "any" })}
      ${actions("Calculate")}
    `,
  live: { watch: ["sipAmount", "sipRate", "sipYears"], require: ["sipAmount", "sipRate", "sipYears"] },
  calculate() {
    const P = Number($("sipAmount").value), rate = Number($("sipRate").value), years = Number($("sipYears").value);
    const n = Math.round(years * 12);
    if (!(P > 0) || !(rate >= 0) || !(n >= 1)) return fail("Enter a monthly amount above zero, a return of zero or more, and at least one month.");

    const i = rate / 12 / 100;
    const value = i === 0 ? P * n : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const invested = P * n;
    const rows = [["Amount invested", money(invested)], ["Estimated returns", money(value - invested)], ["Months", String(n)]];
    return { label: "Estimated value", main: money(value), rows, copy: `Estimated value: ${money(value)}\n` + rows.map(r => r.join(": ")).join("\n") };
  }
};
