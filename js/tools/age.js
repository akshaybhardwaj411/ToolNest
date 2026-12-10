import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

export default {
  id: "age",
  name: "Age Calculator",
  icon: "🎂",
  category: "Date & Time",
  audience: ["school"],
  description: "Calculate your exact age in years, months and days.",
  short: "Discover your exact age from your date of birth.",
  instructions: "Select your date of birth. We calculate your age using today's date.",
  fields: `
      <label class="field-label" for="birth">Your date of birth</label>
      <input class="field" type="date" id="birth">
      <div class="action-row">
        <button class="btn btn-primary" id="calculate">Calculate age</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  calculate() {
    const value = $("birth").value;
    if (!value) return fail("Please select your date of birth.");

    const birth = new Date(value + "T00:00:00");
    const today = new Date();

    if (birth > today) return fail("Birth date cannot be in the future.");

    let y = today.getFullYear() - birth.getFullYear();
    let m = today.getMonth() - birth.getMonth();
    let d = today.getDate() - birth.getDate();

    if (d < 0) {
      m--;
      d += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }

    if (m < 0) {
      y--;
      m += 12;
    }

    return {
      main: `${y} years`,
      sub: `${m} months and ${d} days`,
      copy: `Age: ${y} years, ${m} months, ${d} days`
    };
  }
};
