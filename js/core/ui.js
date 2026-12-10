/* Form-markup helpers for tool modules. Pure string builders, safe to import
   in Node (the build script renders tool pages from these). */

const attr = (extra = {}) => Object.entries(extra)
  .map(([k, v]) => v === true ? ` ${k}` : ` ${k}="${v}"`).join("");

export const numberField = (id, label, placeholder = "", extra = {}) => `
      <label class="field-label" for="${id}">${label}</label>
      <input class="field" type="number" id="${id}" placeholder="${placeholder}"${attr(extra)}>`;

export const textField = (id, label, placeholder = "", extra = {}) => `
      <label class="field-label" for="${id}">${label}</label>
      <input class="field" type="text" id="${id}" placeholder="${placeholder}"${attr(extra)}>`;

export const dateField = (id, label, extra = {}) => `
      <label class="field-label" for="${id}">${label}</label>
      <input class="field" type="date" id="${id}"${attr(extra)}>`;

export const timeField = (id, label, extra = {}) => `
      <label class="field-label" for="${id}">${label}</label>
      <input class="field" type="time" id="${id}"${attr(extra)}>`;

export const textArea = (id, label, placeholder = "", extra = {}) => `
      <label class="field-label" for="${id}">${label}</label>
      <textarea class="field" id="${id}" placeholder="${placeholder}"${attr(extra)}></textarea>`;

/* options: [[value, label], ...]; selected: value */
export const selectField = (id, label, options, selected = null) => `
      <label class="field-label" for="${id}">${label}</label>
      <select class="field" id="${id}">
        ${options.map(([v, l]) =>
          `<option value="${v}"${String(v) === String(selected) ? " selected" : ""}>${l}</option>`
        ).join("\n        ")}
      </select>`;

export const checkField = (id, label, checked = true) => `
      <label class="check"><input type="checkbox" id="${id}"${checked ? " checked" : ""}> ${label}</label>`;

/* calcLabel null -> only Reset */
export const actions = (calcLabel, resetLabel = "Reset") => `
      <div class="action-row">
        ${calcLabel ? `<button class="btn btn-primary" id="calculate">${calcLabel}</button>` : ""}
        <button class="btn btn-secondary" id="reset">${resetLabel}</button>
      </div>`;

/* ---- number helpers ---- */

export const num = value => (value === "" || value == null) ? NaN : Number(value);

/* Indian digit grouping, e.g. 1234567.5 -> 12,34,567.50 */
export const fmt = (n, digits = 2) =>
  Number(n).toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });

export const money = n => "₹" + fmt(n, 2);

/* trim float noise: 0.1+0.2 -> 0.3 */
export const clean = (n, digits = 10) => parseFloat(Number(n).toPrecision(digits));

/* Parse numbers separated by commas / spaces / new lines */
export const parseList = text =>
  String(text).split(/[\s,;]+/).filter(Boolean).map(Number);

/* Change field labels when a mode <select> changes (runs in the browser).
   modes: { key: { a: "label", b: "label", pa?: "placeholder", pb?: "placeholder" } } */
export function bindModes({ select, labelA, labelB, inputA, inputB, modes }) {
  const sel = document.getElementById(select);
  const apply = () => {
    const m = modes[sel.value];
    document.querySelector(`label[for="${inputA}"]`).textContent = m.a;
    document.querySelector(`label[for="${inputB}"]`).textContent = m.b;
    document.getElementById(inputA).placeholder = m.pa || "";
    document.getElementById(inputB).placeholder = m.pb || "";
  };
  sel.addEventListener("change", apply);
  apply();
}
