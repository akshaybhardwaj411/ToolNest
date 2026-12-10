import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions } from "../core/ui.js";

export default {
  id: "attendance",
  name: "Attendance Calculator",
  icon: "🗓️",
  category: "Study",
  audience: ["college"],
  description: "Check your attendance percentage and how many classes you can miss, or must attend, to stay above the minimum.",
  short: "Your attendance percentage and how many classes you can miss.",
  instructions: "Enter the classes held so far, the classes you attended and the minimum percentage your college requires (usually 75).",
  fields: `
      ${numberField("atHeld", "Classes held so far", "e.g. 80", { min: 0 })}
      ${numberField("atAttended", "Classes attended", "e.g. 64", { min: 0 })}
      <label class="field-label" for="atMin">Minimum required (%)</label>
      <input class="field" type="number" id="atMin" value="75" min="1" max="99" step="any">
      ${actions("Check attendance")}
    `,
  live: { watch: ["atHeld", "atAttended", "atMin"], require: ["atHeld", "atAttended", "atMin"] },
  calculate() {
    const t = Number($("atHeld").value), a = Number($("atAttended").value), r = Number($("atMin").value);
    if (!(t > 0) || !(a >= 0) || a > t || !(r > 0 && r < 100)) return fail("Enter classes held above zero, attended not more than held, and a minimum between 1 and 99.");

    const pct = a / t * 100;
    let main, sub;
    if (pct >= r) {
      const canMiss = Math.floor((100 * a - r * t) / r);
      main = `${canMiss} class${canMiss === 1 ? "" : "es"} can be missed`;
      sub = canMiss === 0 ? "You are exactly at the limit. Do not miss the next class." : `You stay at or above ${r}% if you miss up to ${canMiss} more.`;
    } else {
      const need = Math.ceil((r * t - 100 * a) / (100 - r));
      main = `Attend the next ${need} class${need === 1 ? "" : "es"}`;
      sub = `Attend ${need} in a row to reach ${r}%. Missing any of them will push the number higher.`;
    }
    return { label: "Attendance", rows: [["Current attendance", pct.toFixed(2) + "%"], ["Attended", `${a} of ${t}`]], main, sub, copy: `Attendance: ${pct.toFixed(2)}% (${a}/${t}). ${main}.` };
  }
};
