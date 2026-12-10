import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textField, dateField, actions } from "../core/ui.js";

export default {
  id: "exam-countdown",
  name: "Exam Countdown",
  icon: "⏳",
  category: "Study",
  audience: ["school", "college"],
  description: "See how many days, weeks and study hours are left before your exam.",
  short: "Days, weeks and study hours left before your exam.",
  instructions: "Pick your exam date. Study hours assume the number of hours per day you can give, so set a realistic number.",
  fields: `
      ${textField("ecName", "Exam name (optional)", "e.g. Physics unit test")}
      ${dateField("ecDate", "Exam date")}
      <label class="field-label" for="ecHours">Study hours per day</label>
      <input class="field" type="number" id="ecHours" value="3" min="0" max="16" step="0.5">
      ${actions("Count down")}
    `,
  live: { watch: ["ecDate", "ecHours", "ecName"], require: ["ecDate"] },
  calculate() {
    const value = $("ecDate").value;
    if (!value) return fail("Pick the exam date.");

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const exam = new Date(value + "T00:00:00");
    const days = Math.round((exam - today) / 86400000);
    const name = $("ecName").value.trim() || "Your exam";

    if (days < 0) return { label: name, main: "Exam date has passed", sub: `${-days} day(s) ago`, copy: "" };
    if (days === 0) return { label: name, main: "Today", sub: "Good luck.", copy: `${name} is today.` };

    const hours = Math.max(0, Number($("ecHours").value) || 0);
    const rows = [["Days left", String(days)], ["Full weeks left", String(Math.floor(days / 7))], ["Study hours available", String(Math.round(days * hours))]];
    return { label: name, main: `${days} day${days === 1 ? "" : "s"} to go`, rows, copy: `${name}: ${days} days left` };
  }
};
