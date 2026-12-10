import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textField, selectField, actions } from "../core/ui.js";

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

export function parseBase(text, base) {
  const s = text.trim().toLowerCase().replace(/^0[xbo]/, "");
  if (!s) return null;
  let n = 0n;
  for (const ch of s) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) return null;
    n = n * BigInt(base) + BigInt(d);
  }
  return n;
}

export default {
  id: "base-converter",
  name: "Number Base Converter",
  icon: "💻",
  category: "Text & Code",
  audience: ["college", "professional"],
  description: "Convert numbers between binary, octal, decimal and hexadecimal.",
  short: "Binary, octal, decimal and hexadecimal conversions.",
  instructions: "Enter a number, choose the base it is written in, and see it in all four bases. Very large numbers work too.",
  fields: `
      ${textField("bcValue", "Number", "e.g. 255", { autocomplete: "off", spellcheck: "false" })}
      ${selectField("bcBase", "Written in", [["2", "Binary (base 2)"], ["8", "Octal (base 8)"], ["10", "Decimal (base 10)"], ["16", "Hexadecimal (base 16)"]], "10")}
      ${actions("Convert")}
    `,
  live: { watch: ["bcValue", "bcBase"], require: ["bcValue"] },
  calculate() {
    const base = Number($("bcBase").value), n = parseBase($("bcValue").value, base);
    if (n === null) return fail(`That is not a valid base ${base} number.`);
    const rows = [["Binary", n.toString(2)], ["Octal", n.toString(8)], ["Decimal", n.toString(10)], ["Hexadecimal", n.toString(16).toUpperCase()]];
    return { label: "Converted", rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
