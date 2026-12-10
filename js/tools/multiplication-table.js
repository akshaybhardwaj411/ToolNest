import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions, clean } from "../core/ui.js";

export default {
  id: "multiplication-table",
  name: "Multiplication Table",
  icon: "✖️",
  category: "Math",
  audience: ["school"],
  description: "Generate the multiplication table of any number, up to any length.",
  short: "The table of any number, as long as you need.",
  instructions: "Enter a number and how far the table should go. It updates as you type.",
  fields: `
      ${numberField("mtNumber", "Number", "e.g. 7", { step: "any" })}
      ${numberField("mtUpto", "Up to", "10", { min: 1, max: 100, value: 10 })}
      ${actions("Show table")}
    `,
  live: { watch: ["mtNumber", "mtUpto"], require: ["mtNumber", "mtUpto"] },
  calculate() {
    const n = Number($("mtNumber").value), upto = Number($("mtUpto").value);
    if (!Number.isFinite(n)) return fail("Enter a number.");
    if (!Number.isInteger(upto) || upto < 1 || upto > 100) return fail("Up to must be a whole number from 1 to 100.");

    const lines = Array.from({ length: upto }, (_, i) => `${n} × ${i + 1} = ${clean(n * (i + 1), 12)}`);
    return { label: `Table of ${n}`, pre: lines.join("\n"), copy: lines.join("\n") };
  }
};
