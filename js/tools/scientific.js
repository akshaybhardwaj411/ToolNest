import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { selectField, textField, actions, clean } from "../core/ui.js";

/* Safe expression evaluator (no eval): + - * / ^ ! % ( ) , functions, pi, e */
export function evaluate(source, degrees = true) {
  const s = source.replace(/\s+/g, "").toLowerCase()
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt");
  let i = 0;

  const toRad = x => degrees ? x * Math.PI / 180 : x;
  const fromRad = x => degrees ? x * 180 / Math.PI : x;
  const fns = {
    sin: x => Math.sin(toRad(x)), cos: x => Math.cos(toRad(x)), tan: x => Math.tan(toRad(x)),
    asin: x => fromRad(Math.asin(x)), acos: x => fromRad(Math.acos(x)), atan: x => fromRad(Math.atan(x)),
    log: Math.log10, ln: Math.log, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp
  };

  const fact = n => {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Factorial needs a whole number from 0 to 170.");
    let r = 1; for (let k = 2; k <= n; k++) r *= k; return r;
  };

  function expr() {
    let v = term();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++]; const r = term(); v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  function term() {
    let v = unary();
    for (;;) {
      if (s[i] === "*") { i++; v *= unary(); }
      else if (s[i] === "/") { i++; v /= unary(); }
      else if (i < s.length && /[(a-z0-9.]/.test(s[i])) { v *= unary(); } /* 2(3), 2pi */
      else return v;
    }
  }

  function unary() {
    if (s[i] === "-") { i++; return -unary(); }
    if (s[i] === "+") { i++; return unary(); }
    return power();
  }

  function power() {
    const base = postfix();
    if (s[i] === "^") { i++; return Math.pow(base, unary()); }
    return base;
  }

  function postfix() {
    let v = primary();
    for (;;) {
      if (s[i] === "!") { i++; v = fact(v); }
      else if (s[i] === "%") { i++; v /= 100; }
      else return v;
    }
  }

  function primary() {
    if (s[i] === "(") {
      i++; const v = expr();
      if (s[i] !== ")") throw new Error("Missing closing bracket.");
      i++; return v;
    }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { i += num[0].length; return parseFloat(num[0]); }
    const id = /^[a-z]+/.exec(s.slice(i));
    if (id) {
      const name = id[0];
      if (name === "pi") { i += 2; return Math.PI; }
      if (name === "e") { i += 1; return Math.E; }
      if (fns[name] && s[i + name.length] === "(") {
        i += name.length + 1; const v = expr();
        if (s[i] !== ")") throw new Error("Missing closing bracket.");
        i++; return fns[name](v);
      }
      throw new Error(`Unknown name "${name}".`);
    }
    throw new Error("Unexpected input in the expression.");
  }

  if (!s) throw new Error("Type an expression first.");
  const result = expr();
  if (i < s.length) throw new Error("Unexpected input in the expression.");
  if (!Number.isFinite(result)) throw new Error("The result is not a finite number.");
  return clean(result, 12);
}

const KEYS = [
  ["sin(", "sin"], ["cos(", "cos"], ["tan(", "tan"], ["log(", "log"], ["ln(", "ln"],
  ["(", "("], [")", ")"], ["^", "xʸ"], ["sqrt(", "√"], ["!", "n!"],
  ["7", "7"], ["8", "8"], ["9", "9"], ["/", "÷"], ["pi", "π"],
  ["4", "4"], ["5", "5"], ["6", "6"], ["*", "×"], ["e", "e"],
  ["1", "1"], ["2", "2"], ["3", "3"], ["-", "−"], ["%", "%"],
  ["0", "0"], [".", "."], ["DEL", "⌫"], ["+", "+"], ["=", "="]
];

export default {
  id: "scientific",
  name: "Scientific Calculator",
  icon: "🧮",
  category: "Math",
  audience: ["school", "college"],
  description: "A full scientific calculator with trigonometry, logarithms, powers and brackets.",
  short: "Trigonometry, logs, powers and brackets in one calculator.",
  instructions: "Type an expression or use the keys, then press = or Enter. Switch between degrees and radians for trigonometry. Brackets and operator order are handled for you.",
  fields: `
      ${textField("sciExpr", "Expression", "e.g. 2*(3+4)^2 / sin(30)", { autocomplete: "off", spellcheck: "false", inputmode: "text" })}
      ${selectField("sciMode", "Angle unit", [["deg", "Degrees"], ["rad", "Radians"]], "deg")}
      <div class="keypad" id="keypad">
        ${KEYS.map(([k, l]) => `<button type="button" class="key${k === "=" ? " key-eq" : ""}" data-key="${k}">${l}</button>`).join("")}
      </div>
      ${actions("Calculate", "Clear")}
    `,
  calculate() {
    const expression = $("sciExpr").value;
    try {
      const value = evaluate(expression, $("sciMode").value === "deg");
      return { label: "Answer", main: String(value), sub: expression.trim(), copy: String(value) };
    } catch (error) {
      return fail(error.message);
    }
  },
  mount({ result }) {
    const input = $("sciExpr");
    const run = () => result.show(this.calculate());

    $("keypad").addEventListener("click", event => {
      const key = event.target.closest("[data-key]")?.dataset.key;
      if (!key) return;

      if (key === "=") return run();
      if (key === "DEL") { input.value = input.value.slice(0, -1); return input.focus(); }

      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, start) + key + input.value.slice(end);
      input.focus();
      input.setSelectionRange(start + key.length, start + key.length);
    });

    input.addEventListener("keydown", event => {
      if (event.key === "Enter") run();
    });
  }
};
