/* Theme toggle. Runs on every page (imported by each page entry).
   The saved theme is also applied by a tiny inline script in <head>
   (see scripts/build.mjs) so there is no flash of the wrong theme. */

const KEY = "toolnest-theme";

function setTheme(theme, button) {
  document.documentElement.dataset.theme = theme;
  if (button) button.textContent = theme === "dark" ? "☀" : "☾";

  try {
    localStorage.setItem(KEY, theme);
  } catch (e) {}
}

function initTheme() {
  const button = document.getElementById("themeBtn");
  if (!button) return;

  button.textContent =
    document.documentElement.dataset.theme === "light" ? "☾" : "☀";

  button.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "dark" ? "light" : "dark", button);
  });
}

initTheme();
