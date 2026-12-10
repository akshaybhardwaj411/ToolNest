import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { dateField, numberField, selectField, actions } from "../core/ui.js";

const utc = s => Date.parse(s + "T00:00:00Z");
const isWeekend = ms => { const d = new Date(ms).getUTCDay(); return d === 0 || d === 6; };
const DAY = 86400000;

export function countBusinessDays(a, b) {          /* inclusive of both dates */
  let from = Math.min(a, b), to = Math.max(a, b), n = 0;
  for (let t = from; t <= to; t += DAY) if (!isWeekend(t)) n++;
  return n;
}

export function addBusinessDays(start, n) {
  let t = start, step = n < 0 ? -1 : 1, left = Math.abs(n);
  while (left > 0) { t += step * DAY; if (!isWeekend(t)) left--; }
  return t;
}

export default {
  id: "business-days",
  name: "Working Days Calculator",
  icon: "🗂️",
  category: "Date & Time",
  audience: ["professional"],
  description: "Count the working days between two dates, or find the date that is a number of working days away.",
  short: "Working days between dates, or a date N working days away.",
  instructions: "Saturdays and Sundays are skipped. Public holidays are not removed, so subtract those yourself. Counting includes both the start and end dates.",
  fields: `
      ${selectField("bdMode", "I want to", [["count", "Count working days between two dates"], ["add", "Find the date after N working days"]], "count")}
      ${dateField("bdStart", "Start date")}
      <div id="bdEndWrap">${dateField("bdEnd", "End date")}</div>
      <div id="bdDaysWrap" hidden>${numberField("bdDays", "Working days to add (negative to go back)", "e.g. 30", { step: 1 })}</div>
      ${actions("Calculate")}
    `,
  calculate() {
    const mode = $("bdMode").value, s = $("bdStart").value;
    if (!s) return fail("Pick the start date.");

    if (mode === "count") {
      const e = $("bdEnd").value;
      if (!e) return fail("Pick the end date.");
      const work = countBusinessDays(utc(s), utc(e));
      const total = Math.abs(utc(e) - utc(s)) / DAY + 1;
      return { label: "Working days", main: String(work), sub: `${total - work} weekend day(s) skipped out of ${total} calendar days.`, copy: `${work} working days between ${s} and ${e}` };
    }

    const n = Number($("bdDays").value);
    if (!Number.isInteger(n) || n === 0) return fail("Enter a whole number of working days, other than zero.");
    const t = addBusinessDays(utc(s), n);
    const text = new Date(t).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    return { label: `${Math.abs(n)} working day${Math.abs(n) === 1 ? "" : "s"} ${n > 0 ? "after" : "before"} ${s}`, main: text, copy: text };
  },
  mount() {
    const sync = () => {
      const add = $("bdMode").value === "add";
      $("bdEndWrap").hidden = add;
      $("bdDaysWrap").hidden = !add;
    };
    $("bdMode").addEventListener("change", sync);
    $("reset").addEventListener("click", () => setTimeout(sync, 0));
  }
};
