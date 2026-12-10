import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, money } from "../core/ui.js";

export function emi(P, annualRate, months) {
  const r = annualRate / 12 / 100;
  return r === 0 ? P / months : P * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
}

export default {
  id: "emi",
  name: "EMI Calculator",
  icon: "🏦",
  category: "Finance",
  audience: ["professional", "college"],
  description: "Calculate the monthly EMI, total interest and total payment for a home, car, personal or education loan.",
  short: "Monthly EMI, total interest and total payment for any loan.",
  instructions: "Enter the loan amount, the yearly interest rate and the tenure. EMI uses the standard reducing-balance formula. Your bank's figure may differ slightly because of fees.",
  fields: `
      ${numberField("emiAmount", "Loan amount (₹)", "e.g. 500000", { min: 0, step: "any" })}
      ${numberField("emiRate", "Interest rate (% per year)", "e.g. 9.5", { min: 0, step: "any" })}
      ${numberField("emiTenure", "Tenure", "e.g. 5", { min: 0, step: "any" })}
      ${selectField("emiUnit", "Tenure in", [["years", "Years"], ["months", "Months"]], "years")}
      ${actions("Calculate EMI")}
    `,
  live: { watch: ["emiAmount", "emiRate", "emiTenure", "emiUnit"], require: ["emiAmount", "emiRate", "emiTenure"] },
  calculate() {
    const P = Number($("emiAmount").value), rate = Number($("emiRate").value);
    const months = Math.round(Number($("emiTenure").value) * ($("emiUnit").value === "years" ? 12 : 1));
    if (!(P > 0) || !(rate >= 0) || !(months >= 1)) return fail("Enter a loan amount above zero, a rate of zero or more, and a tenure of at least one month.");

    const m = emi(P, rate, months), total = m * months;
    const rows = [["Principal", money(P)], ["Total interest", money(total - P)], ["Total payment", money(total)], ["Number of payments", String(months)]];
    return { label: "Monthly EMI", main: money(m), rows, copy: `EMI: ${money(m)}\n` + rows.map(r => r.join(": ")).join("\n") };
  }
};
