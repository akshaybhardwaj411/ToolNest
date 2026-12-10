import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions } from "../core/ui.js";

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = n => String(n).split("").map(d => SUP[d]).join("");

export function factorize(n) {
  const f = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) f.push([p, e]);
  }
  if (n > 1) f.push([n, 1]);
  return f;
}

export default {
  id: "prime-factors",
  name: "Prime and Factors",
  icon: "🧩",
  category: "Math",
  audience: ["school"],
  description: "Check if a number is prime and see its prime factorisation and all factors.",
  short: "Prime check, prime factorisation and all factors.",
  instructions: "Enter a whole number from 2 to 1,000,000,000,000.",
  fields: `
      ${numberField("pfNumber", "Number", "e.g. 360", { min: 2 })}
      ${actions("Find factors")}
    `,
  live: { watch: ["pfNumber"], require: ["pfNumber"] },
  calculate() {
    const n = Number($("pfNumber").value);
    if (!Number.isInteger(n) || n < 2 || n > 1e12) return fail("Enter a whole number from 2 to 1,000,000,000,000.");

    const f = factorize(n);
    const isPrime = f.length === 1 && f[0][1] === 1;
    const facts = f.map(([p, e]) => e > 1 ? `${p}${sup(e)}` : String(p)).join(" × ");

    let all = [];
    if (n <= 1e9) {
      for (let d = 1; d * d <= n; d++) if (n % d === 0) { all.push(d); if (d !== n / d) all.push(n / d); }
      all.sort((a, b) => a - b);
    }
    const rows = [["Prime?", isPrime ? "Yes, it is prime" : "No, it is composite"], ["Prime factorisation", isPrime ? String(n) : facts]];
    if (all.length) { rows.push(["Number of factors", String(all.length)], ["All factors", all.join(", ")]); }
    return { label: `About ${n}`, rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
