import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textField, actions } from "../core/ui.js";

const MAP = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];

export const toRoman = n => MAP.reduce((out, [v, s]) => { while (n >= v) { out += s; n -= v; } return out; }, "");
export function fromRoman(str) {
  let total = 0, i = 0;
  for (const [v, s] of MAP) while (str.startsWith(s, i)) { total += v; i += s.length; }
  return i === str.length && toRoman(total) === str ? total : NaN;
}

export default {
  id: "roman-numerals",
  name: "Roman Numeral Converter",
  icon: "🏛️",
  category: "Math",
  audience: ["school"],
  description: "Convert numbers to Roman numerals and Roman numerals back to numbers.",
  short: "Numbers to Roman numerals, and back.",
  instructions: "Type a number from 1 to 3999 to get Roman numerals, or type Roman numerals like XLII to get the number.",
  fields: `
      ${textField("rnInput", "Number or Roman numeral", "e.g. 2026 or MMXXVI", { autocomplete: "off", autocapitalize: "characters" })}
      ${actions("Convert")}
    `,
  live: { watch: ["rnInput"], require: ["rnInput"] },
  calculate() {
    const v = $("rnInput").value.trim().toUpperCase();
    if (/^\d+$/.test(v)) {
      const n = Number(v);
      if (n < 1 || n > 3999) return fail("Roman numerals cover 1 to 3999.");
      return { label: "Roman numeral", main: toRoman(n), sub: `${n} in Roman numerals`, copy: toRoman(n) };
    }
    const n = fromRoman(v);
    if (!Number.isFinite(n)) return fail("Enter a number from 1 to 3999, or a valid Roman numeral such as XIV.");
    return { label: "Number", main: String(n), sub: `${v} as a number`, copy: String(n) };
  }
};
