import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { timeField, numberField, actions } from "../core/ui.js";

const hm = mins => `${Math.floor(mins / 60)} h ${String(Math.round(mins % 60)).padStart(2, "0")} min`;

export default {
  id: "work-hours",
  name: "Work Hours Calculator",
  icon: "🕘",
  category: "Productivity",
  audience: ["professional"],
  description: "Find the hours worked between a start and end time, after breaks, for a day or a whole week.",
  short: "Hours worked between two times, after breaks.",
  instructions: "Enter when you started and finished, your total break time and how many days you worked. A finish time earlier than the start is treated as the next day.",
  fields: `
      ${timeField("whStart", "Start time")}
      ${timeField("whEnd", "End time")}
      ${numberField("whBreak", "Break (minutes per day)", "e.g. 45", { min: 0, value: 0 })}
      ${numberField("whDays", "Days worked", "1", { min: 1, max: 31, value: 1 })}
      ${actions("Calculate")}
    `,
  live: { watch: ["whStart", "whEnd", "whBreak", "whDays"], require: ["whStart", "whEnd"] },
  calculate() {
    const [sh, sm] = $("whStart").value.split(":").map(Number), [eh, em] = $("whEnd").value.split(":").map(Number);
    if ([sh, sm, eh, em].some(Number.isNaN)) return fail("Enter both start and end times.");

    let mins = (eh * 60 + em) - (sh * 60 + sm);
    if (mins <= 0) mins += 24 * 60;
    const brk = Math.max(0, Number($("whBreak").value) || 0), days = Math.max(1, Math.round(Number($("whDays").value) || 1));
    if (brk >= mins) return fail("Break time is longer than the time between start and end.");

    const day = mins - brk, total = day * days;
    const rows = [["Per day", hm(day)], ["Per day (decimal)", (day / 60).toFixed(2) + " hours"]];
    if (days > 1) rows.push([`Total for ${days} days`, hm(total)], ["Total (decimal)", (total / 60).toFixed(2) + " hours"]);
    return { label: "Time worked", main: hm(day), rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
