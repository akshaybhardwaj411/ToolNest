/* Entry for the homepage: search across every tool. */
import "../core/boot.js";
import { $ } from "../core/dom.js";

/* Old single-page links (index.html#tool-age) -> tool pages */
if (location.hash.startsWith("#tool-")) {
  location.replace("tools/" + location.hash.slice(6) + "/");
}

if (location.hash === "#search") setTimeout(() => $("search").focus(), 0);

const rows = [...document.querySelectorAll("#searchResults .tool-card")];

function search() {
  const q = $("search").value.toLowerCase().trim();
  const searching = q !== "";

  $("searchResults").hidden = !searching;
  $("browse").hidden = searching;

  let visible = 0;
  rows.forEach(row => {
    const show = !searching || row.dataset.text.includes(q);
    row.parentElement.hidden = !show;
    if (show) visible++;
  });

  $("empty").hidden = !searching || visible !== 0;
}

$("search").addEventListener("input", search);
