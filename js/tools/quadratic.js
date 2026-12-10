import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, actions, clean } from "../core/ui.js";

export default {
  id: "quadratic",
  name: "Quadratic Equation Solver",
  icon: "📐",
  category: "Math",
  audience: ["school", "college"],
  description: "Solve ax² + bx + c = 0 and see the discriminant and nature of the roots.",
  short: "Roots, discriminant and vertex of ax² + bx + c = 0.",
  instructions: "Enter the coefficients a, b and c of ax² + bx + c = 0. The coefficient a cannot be zero.",
  fields: `
      ${numberField("qa", "a (coefficient of x²)", "e.g. 1", { step: "any" })}
      ${numberField("qb", "b (coefficient of x)", "e.g. -5", { step: "any" })}
      ${numberField("qc", "c (constant)", "e.g. 6", { step: "any" })}
      ${actions("Solve")}
    `,
  live: { watch: ["qa", "qb", "qc"], require: ["qa", "qb", "qc"] },
  calculate() {
    const a = Number($("qa").value), b = Number($("qb").value), c = Number($("qc").value);
    if (![a, b, c].every(Number.isFinite)) return fail("Enter all three coefficients.");
    if (a === 0) return fail("a cannot be zero. That equation is linear, not quadratic.");

    const d = b * b - 4 * a * c;
    const vx = -b / (2 * a), vy = a * vx * vx + b * vx + c;
    let nature, roots;

    if (d > 0) {
      const r = Math.sqrt(d);
      nature = "Two distinct real roots";
      roots = [["x₁", String(clean((-b + r) / (2 * a), 8))], ["x₂", String(clean((-b - r) / (2 * a), 8))]];
    } else if (d === 0) {
      nature = "One repeated real root";
      roots = [["x", String(clean(vx, 8))]];
    } else {
      const re = clean(vx, 8), im = clean(Math.sqrt(-d) / (2 * Math.abs(a)), 8);
      nature = "Two complex roots";
      roots = [["x₁", `${re} + ${im}i`], ["x₂", `${re} - ${im}i`]];
    }

    const rows = [["Discriminant", String(clean(d, 10))], ["Nature", nature], ...roots,
      ["Vertex", `(${clean(vx, 8)}, ${clean(vy, 8)})`]];
    const sg = v => (v < 0 ? "- " : "+ ") + Math.abs(v);
    return { label: `${a}x² ${sg(b)}x ${sg(c)} = 0`, rows, copy: rows.map(r => r.join(": ")).join("\n") };
  }
};
