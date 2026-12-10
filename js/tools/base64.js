import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textArea } from "../core/ui.js";

export const encode = text => {
  const bytes = new TextEncoder().encode(text);
  let bin = ""; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
};
export const decode = b64 => {
  const bin = atob(b64.replace(/\s+/g, ""));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};

export default {
  id: "base64",
  name: "Base64 Encode and Decode",
  icon: "🔐",
  category: "Text & Code",
  audience: ["professional", "college"],
  description: "Encode text to Base64 or decode Base64 back to text, with full Unicode support.",
  short: "Encode text to Base64, or decode it back.",
  instructions: "Type or paste text, then choose Encode or Decode. Unicode text such as Hindi and emoji works too.",
  fields: `
      ${textArea("b64Input", "Text or Base64", "Type or paste here...")}
      <div class="action-row">
        <button class="btn btn-primary" id="b64Encode">Encode</button>
        <button class="btn btn-secondary" id="b64Decode">Decode</button>
        <button class="btn btn-outline" id="reset">Clear</button>
      </div>
    `,
  mount({ result }) {
    $("b64Encode").addEventListener("click", () => {
      const t = $("b64Input").value;
      if (!t) return result.show(fail("Enter some text to encode."));
      const o = encode(t); result.show({ label: "Encoded", pre: o, copy: o });
    });
    $("b64Decode").addEventListener("click", () => {
      const t = $("b64Input").value;
      if (!t.trim()) return result.show(fail("Enter Base64 text to decode."));
      try { const o = decode(t); result.show({ label: "Decoded", pre: o, copy: o }); }
      catch (e) { result.show(fail("That is not valid Base64 text.")); }
    });
  }
};
