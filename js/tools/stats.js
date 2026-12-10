import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textArea, actions, parseList, clean } from "../core/ui.js";

export default {
  id: "stats",
  name: "Mean, Median and Mode",
  icon: "📈",
  category: "Math",
  audience: ["school", "college"],
  description: "Mean, median, mode, range and standard deviation of a list of numbers.",
  short: "Mean, median, mode, range and standard deviation.",
  instructions: "Paste or type numbers separated by commas, spaces or new lines. Both population and sample standard deviation are shown.",
  fields: `
      ${textArea("stData", "Numbers", "e.g. 12, 15, 15, 18, 22")}
      ${actions("Calculate")}
    `,
  live: { watch: ["stData"], require: ["stData"] },
  calculate() {
    const data = parseList($("stData").value);
    if (!data.length || data.some(n => !Number.isFinite(n))) return fail("Enter numbers only, separated by commas, spaces or new lines.");

    const n = data.length, sum = data.reduce((a, b) => a + b, 0), mean = sum / n;
    const sorted = [...data].sort((a, b) => a - b);
    const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;

    const counts = new Map();
    data.forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
    const top = Math.max(...counts.values());
    const mode = top === 1 ? "No repeated value" : [...counts].filter(([, c]) => c === top).map(([v]) => v).join(", ");

    const ss = data.reduce((a, v) => a + (v - mean) ** 2, 0);
    const f = v => String(clean(v, 8));
    const rows = [
      ["Count", String(n)], ["Sum", f(sum)], ["Mean", f(mean)], ["Median", f(median)], ["Mode", mode],
      ["Minimum", f(sorted[0])], ["Maximum", f(sorted[n - 1])], ["Range", f(sorted[n - 1] - sorted[0])],
      ["Variance (population)", f(ss / n)], ["Std deviation (population)", f(Math.sqrt(ss / n))],
      ["Std deviation (sample)", n > 1 ? f(Math.sqrt(ss / (n - 1))) : "Needs 2 or more values"]
    ];
    return { label: "Statistics", rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
