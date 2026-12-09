/* Tiny DOM helpers. Safe to import anywhere (no DOM access at import time). */

export const $ = id => document.getElementById(id);

export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}
