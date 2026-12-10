import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { checkField, actions } from "../core/ui.js";

const SETS = { pwLower: "abcdefghijkmnopqrstuvwxyz", pwUpper: "ABCDEFGHJKLMNPQRSTUVWXYZ", pwDigits: "23456789", pwSymbols: "!@#$%^&*()-_=+?" };

/* unbiased random index using crypto */
function randomIndex(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}

export default {
  id: "password",
  name: "Password Generator",
  icon: "🔑",
  category: "Text & Code",
  audience: ["professional", "college"],
  description: "Generate strong random passwords. Created in your browser and never sent anywhere.",
  short: "Strong random passwords, made in your browser.",
  instructions: "Choose a length and the character types to include. Passwords use your browser's secure random generator, skip look-alike characters such as 0, O, 1 and l, and are never stored.",
  fields: `
      <label class="field-label" for="pwLength">Length: <strong id="pwLengthValue">16</strong></label>
      <input type="range" id="pwLength" min="8" max="64" value="16" class="range">
      ${checkField("pwLower", "Lowercase letters")}
      ${checkField("pwUpper", "Uppercase letters")}
      ${checkField("pwDigits", "Numbers")}
      ${checkField("pwSymbols", "Symbols")}
      ${actions("Generate password")}
    `,
  calculate() {
    const pool = Object.keys(SETS).filter(id => $(id).checked);
    if (!pool.length) return fail("Choose at least one type of character.");
    const length = Number($("pwLength").value);

    const chars = pool.join("") && pool.map(id => SETS[id]).join("");
    const out = pool.map(id => SETS[id][randomIndex(SETS[id].length)]);   /* one of each chosen type */
    while (out.length < length) out.push(chars[randomIndex(chars.length)]);
    for (let i = out.length - 1; i > 0; i--) { const j = randomIndex(i + 1); [out[i], out[j]] = [out[j], out[i]]; }

    const password = out.join("");
    const bits = Math.round(length * Math.log2(chars.length));
    const strength = bits >= 100 ? "Very strong" : bits >= 70 ? "Strong" : bits >= 50 ? "Fair" : "Weak";
    return { label: "Your password", pre: password, rows: [["Strength", `${strength} (about ${bits} bits)`]], copy: password };
  },
  mount() {
    $("pwLength").addEventListener("input", () => { $("pwLengthValue").textContent = $("pwLength").value; });
    $("reset").addEventListener("click", () => setTimeout(() => { $("pwLengthValue").textContent = $("pwLength").value; }, 0));
  }
};
