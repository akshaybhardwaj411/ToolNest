import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

export default {
  id: "percentage",
  name: "Marks Percentage Calculator",
  icon: "📊",
  category: "Study",
  audience: ["school", "college"],
  description: "Calculate your marks percentage with a clear breakdown.",
  short: "Find your percentage from obtained and total marks.",
  instructions: "Enter your obtained marks and total marks. Your percentage is calculated instantly.",
  fields: `
      <label class="field-label" for="obtained">Obtained marks</label>
      <input class="field" type="number" id="obtained" placeholder="e.g. 450" min="0">

      <label class="field-label" for="total">Total marks</label>
      <input class="field" type="number" id="total" placeholder="e.g. 500" min="1">

      <div class="action-row">
        <button class="btn btn-primary" id="calculate">Calculate percentage</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  live: {
    watch: ["obtained", "total"],
    require: ["obtained", "total"]
  },
  calculate() {
    const a = $("obtained").value;
    const b = $("total").value;

    if (
      a === "" ||
      b === "" ||
      Number(b) <= 0 ||
      Number(a) < 0 ||
      Number(a) > Number(b)
    ) {
      return fail("Enter valid marks. Obtained marks cannot exceed total marks.");
    }

    const percentage = Number(a) / Number(b) * 100;

    return {
      main: percentage.toFixed(2) + "%",
      sub: `${a} marks obtained out of ${b}`,
      copy: `Percentage: ${percentage.toFixed(2)}%`
    };
  }
};
