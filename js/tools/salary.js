import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, money } from "../core/ui.js";

const PERIODS = [["year", "Per year"], ["month", "Per month"], ["week", "Per week"], ["day", "Per day"], ["hour", "Per hour"]];

export default {
  id: "salary",
  name: "Salary Converter",
  icon: "💰",
  category: "Finance",
  audience: ["professional"],
  description: "Convert a salary between yearly, monthly, weekly, daily and hourly pay.",
  short: "Yearly, monthly, weekly, daily and hourly pay.",
  instructions: "Enter the amount, choose what period it covers, and set your usual working hours and days. This converts gross pay and does not calculate tax.",
  fields: `
      ${numberField("slAmount", "Amount (₹)", "e.g. 600000", { min: 0, step: "any" })}
      ${selectField("slPeriod", "Pay period", PERIODS, "year")}
      ${numberField("slHours", "Working hours per day", "8", { min: 1, max: 24, step: "any", value: 8 })}
      ${numberField("slDays", "Working days per week", "5", { min: 1, max: 7, step: "any", value: 5 })}
      ${actions("Convert")}
    `,
  live: { watch: ["slAmount", "slPeriod", "slHours", "slDays"], require: ["slAmount"] },
  calculate() {
    const amount = Number($("slAmount").value), hrs = Number($("slHours").value), days = Number($("slDays").value);
    if (!(amount > 0) || !(hrs > 0 && hrs <= 24) || !(days > 0 && days <= 7)) return fail("Enter an amount above zero, hours from 1 to 24 and days from 1 to 7.");

    const perYearOf = { year: 1, month: 12, week: 52, day: 52 * days, hour: 52 * days * hrs };
    const year = amount * perYearOf[$("slPeriod").value];
    const rows = [["Per year", money(year)], ["Per month", money(year / 12)], ["Per week", money(year / 52)], ["Per day", money(year / (52 * days))], ["Per hour", money(year / (52 * days * hrs))]];
    return { label: "Equivalent pay", rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
