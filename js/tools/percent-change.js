import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, bindModes, clean } from "../core/ui.js";

const MODES = {
  of: { a: "Percentage (%)", b: "Of this number", pa: "e.g. 15", pb: "e.g. 2400" },
  is: { a: "This number", b: "Out of", pa: "e.g. 45", pb: "e.g. 180" },
  change: { a: "Old value", b: "New value", pa: "e.g. 80", pb: "e.g. 100" }
};

export default {
  id: "percent-change",
  name: "Percentage Calculator",
  icon: "％",
  category: "Math",
  audience: ["professional", "school"],
  description: "Find a percentage of a number, what percent one number is of another, or the percentage change.",
  short: "Percent of a number, ratio and percentage change.",
  instructions: "Choose what you want to work out, then fill the two values. Percentage change shows an increase or a decrease.",
  fields: `
      ${selectField("pcMode", "I want to find", [["of", "X% of a number"], ["is", "What % one number is of another"], ["change", "Percentage increase or decrease"]], "of")}
      ${numberField("pcA", "Percentage (%)", "e.g. 15", { step: "any" })}
      ${numberField("pcB", "Of this number", "e.g. 2400", { step: "any" })}
      ${actions("Calculate")}
    `,
  live: { watch: ["pcMode", "pcA", "pcB"], require: ["pcA", "pcB"] },
  calculate() {
    const mode = $("pcMode").value, a = Number($("pcA").value), b = Number($("pcB").value);
    if (!Number.isFinite(a) || !Number.isFinite(b) || $("pcA").value === "" || $("pcB").value === "") return fail("Enter both values.");

    if (mode === "of") {
      const r = clean(a / 100 * b, 10);
      return { label: "Answer", main: String(r), sub: `${a}% of ${b}`, copy: `${a}% of ${b} = ${r}` };
    }
    if (mode === "is") {
      if (b === 0) return fail("The second number cannot be zero.");
      const r = clean(a / b * 100, 8);
      return { label: "Answer", main: r + "%", sub: `${a} is ${r}% of ${b}`, copy: `${a} is ${r}% of ${b}` };
    }
    if (a === 0) return fail("The old value cannot be zero.");
    const r = clean((b - a) / Math.abs(a) * 100, 8);
    const word = r >= 0 ? "increase" : "decrease", art = r >= 0 ? "An" : "A";
    return { label: "Percentage change", main: Math.abs(r) + "%", sub: `${art} ${word} from ${a} to ${b}`, copy: `${Math.abs(r)}% ${word} from ${a} to ${b}` };
  },
  mount() {
    bindModes({ select: "pcMode", inputA: "pcA", inputB: "pcB", modes: MODES });
    $("reset").addEventListener("click", () => setTimeout(() => $("pcMode").dispatchEvent(new Event("change")), 0));
  }
};
