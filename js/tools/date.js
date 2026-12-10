import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

export default {
  id: "date",
  name: "Date Calculator",
  icon: "📅",
  category: "Date & Time",
  audience: ["school", "professional"],
  description: "Find the exact number of days between two dates.",
  short: "Calculate the difference between any two dates.",
  instructions: "Choose your start date and end date to calculate the difference.",
  fields: `
      <label class="field-label" for="date1">Start date</label>
      <input class="field" type="date" id="date1">

      <label class="field-label" for="date2">End date</label>
      <input class="field" type="date" id="date2">

      <div class="action-row">
        <button class="btn btn-primary" id="calculate">Calculate difference</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  calculate() {
    const a = $("date1").value;
    const b = $("date2").value;

    if (!a || !b) return fail("Please select both dates.");

    const start = Date.parse(a + "T00:00:00Z");
    const end = Date.parse(b + "T00:00:00Z");
    const days = Math.abs(end - start) / 86400000;

    return {
      main: days + " days",
      sub: "Difference between the selected dates.",
      copy: `Date difference: ${days} days`
    };
  }
};
