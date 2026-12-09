import { $, escapeHTML } from "./dom.js";

/* Placeholder markup is shared with the build script so the
   server-rendered page and the JS reset state are identical. */
export const PLACEHOLDER_HTML = `
    <div>
      <span>✧</span>
      Your result will appear here.
      <br>Enter your details to get started.
    </div>
  `;

/* Standard validation-error result returned by tool.calculate() */
export const fail = message => ({
  main: "Check your input",
  sub: message,
  copy: ""
});

/* Result panel + copy button controller (one per tool page) */
export function createResultPanel() {
  const content = $("resultContent");
  const copyBtn = $("copyResult");
  let lastCopy = "";

  function reset() {
    content.className = "result-placeholder";
    content.innerHTML = PLACEHOLDER_HTML;
    copyBtn.classList.add("hidden");
    lastCopy = "";
  }

  function show(data) {
    if (!data) return;

    content.className = "result-panel";
    content.innerHTML = `
    <div class="result-label">${escapeHTML(data.label || "CALCULATION RESULT")}</div>
    <div class="result-value">${escapeHTML(data.main)}</div>
    <div class="result-sub">${escapeHTML(data.sub)}</div>
  `;

    lastCopy = data.copy || "";
    copyBtn.classList.toggle("hidden", !lastCopy);
  }

  copyBtn.addEventListener("click", async () => {
    if (!lastCopy) return;

    try {
      await navigator.clipboard.writeText(lastCopy);
      copyBtn.textContent = "✓ Copied!";
      setTimeout(() => { copyBtn.textContent = "▣ Copy result"; }, 1500);
    } catch (e) {
      copyBtn.textContent = "Copy unavailable";
    }
  });

  return { show, reset };
}
