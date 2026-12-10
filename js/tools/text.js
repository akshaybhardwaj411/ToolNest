import { $ } from "../core/dom.js";

export default {
  id: "text",
  name: "Text Case Converter",
  icon: "🔠",
  category: "Text & Code",
  audience: ["college", "professional"],
  description: "Transform your text into the format you need.",
  short: "Convert your text into uppercase or lowercase.",
  instructions: "Enter your text and choose the conversion you need.",
  fields: `
      <label class="field-label" for="caseText">Your text</label>
      <textarea class="field" id="caseText" placeholder="Type or paste your text..."></textarea>

      <div class="action-row">
        <button class="btn btn-primary" id="upper">UPPERCASE</button>
        <button class="btn btn-secondary" id="lower">lowercase</button>
        <button class="btn btn-outline" id="reset">Clear</button>
      </div>
    `,
  mount({ result }) {
    const input = $("caseText");

    const convert = mode => {
      const value = mode === "upper"
        ? input.value.toUpperCase()
        : input.value.toLowerCase();

      input.value = value;

      result.show({
        main: "Text converted",
        sub: "Successfully converted to " +
          (mode === "upper" ? "uppercase." : "lowercase."),
        copy: value
      });
    };

    $("upper").addEventListener("click", () => convert("upper"));
    $("lower").addEventListener("click", () => convert("lower"));
  }
};
