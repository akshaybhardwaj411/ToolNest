import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions } from "../core/ui.js";

export default {
  id: "target-marks",
  name: "Marks Needed Calculator",
  icon: "🏁",
  category: "Study",
  audience: ["college", "school"],
  description: "Find out the marks you need in your final exam to reach your target overall percentage.",
  short: "Marks needed in the final exam to hit your target.",
  instructions: "Enter the marks you already have (internals, assignments, earlier exams), the final exam's maximum marks and your target percentage.",
  fields: `
      ${numberField("tmGot", "Marks you already have", "e.g. 38", { min: 0, step: "any" })}
      ${numberField("tmOut", "Out of", "e.g. 50", { min: 0, step: "any" })}
      ${numberField("tmFinal", "Final exam maximum marks", "e.g. 100", { min: 1, step: "any" })}
      ${numberField("tmTarget", "Target overall (%)", "e.g. 75", { min: 1, max: 100, step: "any" })}
      ${actions("Calculate")}
    `,
  live: { watch: ["tmGot", "tmOut", "tmFinal", "tmTarget"], require: ["tmGot", "tmOut", "tmFinal", "tmTarget"] },
  calculate() {
    const got = Number($("tmGot").value), out = Number($("tmOut").value), fin = Number($("tmFinal").value), target = Number($("tmTarget").value);
    if (!(got >= 0) || !(out >= 0) || got > out || !(fin > 0) || !(target > 0 && target <= 100)) return fail("Marks you have cannot exceed the total they are out of, and the target must be between 1 and 100.");

    const total = out + fin, needed = target / 100 * total - got;
    const rows = [["Total marks", String(total)], ["Marks needed overall", (target / 100 * total).toFixed(2)]];

    if (needed <= 0) return { label: "Result", main: "Target already reached", sub: "Even a zero in the final keeps you at or above your target.", rows, copy: "" };
    if (needed > fin) return { label: "Result", main: "Not reachable", sub: `You would need ${needed.toFixed(2)} out of ${fin}. Even full marks falls short, so aim a little lower.`, rows, copy: "" };

    const need = Math.ceil(needed * 100) / 100;
    return { label: "Marks needed in the final", main: `${need} / ${fin}`, sub: `That is ${(need / fin * 100).toFixed(1)}% in the final exam.`, rows, copy: `Need ${need} out of ${fin} in the final to reach ${target}%.` };
  }
};
