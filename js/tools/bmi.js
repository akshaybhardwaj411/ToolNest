import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

export default {
  id: "bmi",
  name: "BMI Calculator",
  icon: "⚖️",
  category: "Health",
  audience: ["professional", "college"],
  description: "Calculate your body mass index using height and weight.",
  short: "Check your BMI using your body measurements.",
  instructions: "Enter weight in kilograms and height in centimetres. BMI is a general screening measure, not a diagnosis.",
  fields: `
      <label class="field-label" for="weight">Weight (kg)</label>
      <input class="field" type="number" id="weight" placeholder="e.g. 70" step="0.1" min="0">

      <label class="field-label" for="height">Height (cm)</label>
      <input class="field" type="number" id="height" placeholder="e.g. 175" step="0.1" min="0">

      <div class="action-row">
        <button class="btn btn-primary" id="calculate">Calculate BMI</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  live: {
    watch: ["weight", "height"],
    require: ["weight", "height"]
  },
  calculate() {
    const w = $("weight").value;
    const h = $("height").value;

    if (!w || !h || Number(w) <= 0 || Number(h) <= 0) {
      return fail("Please enter valid weight and height.");
    }

    const bmi = Number(w) / ((Number(h) / 100) ** 2);

    const status = bmi < 18.5
      ? "Below standard adult BMI range"
      : bmi < 25
      ? "Within standard adult BMI range"
      : bmi < 30
      ? "Above standard adult BMI range"
      : "High adult BMI range";

    return {
      main: bmi.toFixed(1),
      sub: status + ". This is a screening measure, not a diagnosis.",
      copy: `BMI: ${bmi.toFixed(1)}\n${status}`
    };
  }
};
