import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textArea } from "../core/ui.js";

export default {
  id: "json-formatter",
  name: "JSON Formatter",
  icon: "🧾",
  category: "Text & Code",
  audience: ["professional", "college"],
  description: "Format, minify and validate JSON, with a clear message when something is wrong.",
  short: "Format, minify and validate JSON.",
  instructions: "Paste your JSON, then choose Format, Minify or Validate. Nothing leaves your browser.",
  fields: `
      ${textArea("jsInput", "JSON", '{"name": "ToolNest", "tools": [1, 2, 3]}', { spellcheck: "false", class: "code" })}
      <div class="action-row">
        <button class="btn btn-primary" id="jsFormat">Format</button>
        <button class="btn btn-secondary" id="jsMinify">Minify</button>
        <button class="btn btn-outline" id="jsValidate">Validate</button>
        <button class="btn btn-outline" id="reset">Clear</button>
      </div>
    `,
  mount({ result }) {
    const parse = () => {
      const text = $("jsInput").value;
      if (!text.trim()) { result.show(fail("Paste some JSON first.")); return null; }
      try { return JSON.parse(text); }
      catch (e) { result.show(fail("Invalid JSON: " + e.message)); return null; }
    };
    const out = (label, text) => result.show({ label, pre: text, copy: text });

    $("jsFormat").addEventListener("click", () => { const v = parse(); if (v !== null || $("jsInput").value.trim() === "null") out("Formatted JSON", JSON.stringify(v, null, 2)); });
    $("jsMinify").addEventListener("click", () => { const v = parse(); if (v !== null || $("jsInput").value.trim() === "null") out("Minified JSON", JSON.stringify(v)); });
    $("jsValidate").addEventListener("click", () => { const v = parse(); if (v !== null || $("jsInput").value.trim() === "null") result.show({ label: "Validation", main: "Valid JSON", sub: Array.isArray(v) ? `An array with ${v.length} item(s).` : typeof v === "object" ? `An object with ${Object.keys(v).length} key(s).` : `A ${typeof v} value.`, copy: "" }); });
  }
};
