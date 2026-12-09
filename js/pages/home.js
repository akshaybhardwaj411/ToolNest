/* Entry for the homepage: search + category filter. */
import "../core/theme.js";
import { $ } from "../core/dom.js";

/* Old single-page links (index.html#tool-age) -> new tool pages */
if (location.hash.startsWith("#tool-")) {
  location.replace("tools/" + location.hash.slice(6) + "/");
}

let currentCategory = "All";

const cards = [...document.querySelectorAll(".tool-card")];
const chips = [...document.querySelectorAll(".category")];

function filterTools() {
  const query = $("search").value.toLowerCase().trim();
  let visible = 0;

  cards.forEach(card => {
    const show =
      card.dataset.name.includes(query) &&
      (currentCategory === "All" || card.dataset.category === currentCategory);

    card.style.display = show ? "" : "none";
    if (show) visible++;
  });

  $("count").textContent = visible + " tools";
  $("empty").hidden = visible !== 0;
}

$("search").addEventListener("input", filterTools);

chips.forEach(chip => {
  chip.addEventListener("click", () => {
    chips.forEach(item => item.classList.remove("active"));
    chip.classList.add("active");
    currentCategory = chip.dataset.category;
    filterTools();
  });
});

filterTools();
