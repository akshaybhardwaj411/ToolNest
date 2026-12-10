import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, money } from "../core/ui.js";

export default {
  id: "compound-interest",
  name: "Compound Interest Calculator",
  icon: "💹",
  category: "Finance",
  audience: ["professional", "school"],
  description: "Compare compound interest with simple interest for any principal, rate and period.",
  short: "Compound and simple interest side by side.",
  instructions: "Enter the principal, yearly interest rate, time in years and how often interest is added. Simple interest is shown for comparison.",
  fields: `
      ${numberField("ciP", "Principal (₹)", "e.g. 100000", { min: 0, step: "any" })}
      ${numberField("ciRate", "Interest rate (% per year)", "e.g. 7", { min: 0, step: "any" })}
      ${numberField("ciYears", "Time (years)", "e.g. 5", { min: 0, step: "any" })}
      ${selectField("ciFreq", "Compounded", [["1", "Yearly"], ["2", "Half-yearly"], ["4", "Quarterly"], ["12", "Monthly"], ["365", "Daily"]], "1")}
      ${actions("Calculate")}
    `,
  live: { watch: ["ciP", "ciRate", "ciYears", "ciFreq"], require: ["ciP", "ciRate", "ciYears"] },
  calculate() {
    const P = Number($("ciP").value), r = Number($("ciRate").value) / 100, t = Number($("ciYears").value), n = Number($("ciFreq").value);
    if (!(P > 0) || !(r >= 0) || !(t > 0)) return fail("Enter a principal above zero, a rate of zero or more, and a time above zero.");

    const A = P * Math.pow(1 + r / n, n * t), si = P * r * t;
    const rows = [["Principal", money(P)], ["Compound interest earned", money(A - P)], ["Simple interest (for comparison)", money(si)], ["Extra from compounding", money(A - P - si)]];
    return { label: "Maturity amount", main: money(A), rows, copy: `Maturity amount: ${money(A)}\n` + rows.map(r => r.join(": ")).join("\n") };
  }
};
