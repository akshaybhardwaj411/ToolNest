import { $ } from "../core/dom.js";

export default {
  id: "words",
  name: "Word Counter",
  icon: "✍️",
  category: "Text & Code",
  audience: ["school", "college", "professional"],
  description: "Count words, characters and reading time while you write.",
  short: "Analyse your text with live statistics.",
  instructions: "Type or paste your text. Word count and character count update automatically.",
  fields: `
      <label class="field-label" for="wordText">Your text</label>
      <textarea class="field" id="wordText" placeholder="Start typing or paste your text here..."></textarea>

      <div class="live-stats">
        <div class="live-stat">
          <strong id="wordCount">0</strong>
          <span>Words</span>
        </div>
        <div class="live-stat">
          <strong id="charCount">0</strong>
          <span>Characters</span>
        </div>
        <div class="live-stat">
          <strong id="readTime">0</strong>
          <span>Min read</span>
        </div>
      </div>

      <div class="action-row">
        <button class="btn btn-secondary" id="reset">Clear text</button>
      </div>
    `,
  calculate() {
    const text = $("wordText").value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const reading = words ? Math.max(1, Math.ceil(words / 200)) : 0;

    return {
      label: "Live analysis",
      main: words + " words",
      sub: `${chars} characters · ${reading} min reading time`,
      copy: `Words: ${words}\nCharacters: ${chars}\nReading time: ${reading} minutes`,
      words,
      chars,
      reading
    };
  },
  mount({ result, onReset }) {
    const input = $("wordText");

    const setStats = (words, chars, reading) => {
      $("wordCount").textContent = words;
      $("charCount").textContent = chars;
      $("readTime").textContent = reading;
    };

    input.addEventListener("input", () => {
      const data = this.calculate();
      setStats(data.words, data.chars, data.reading);

      if (input.value.length) {
        result.show(data);
      } else {
        result.reset();
      }
    });

    onReset(() => setStats(0, 0, 0));
  }
};
