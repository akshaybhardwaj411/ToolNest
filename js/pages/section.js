/* Entry for section pages (school, college, professionals):
   search box + category chips. */
import "../core/theme.js";
import { $ } from "../core/dom.js";

let category = "All";

const groups = [...document.querySelectorAll(".group")];
const chips = [...document.querySelectorAll(".chip")];

function apply() {
  const q = $("search").value.toLowerCase().trim();
  let visible = 0;

  groups.forEach(group => {
    const inCategory = category === "All" || group.dataset.category === category;
    let shown = 0;

    group.querySelectorAll(".tool-row").forEach(row => {
      const show = inCategory && row.dataset.text.includes(q);
      row.parentElement.hidden = !show;
      if (show) shown++;
    });

    group.hidden = shown === 0;
    visible += shown;
  });

  $("empty").hidden = visible !== 0;
}

$("search").addEventListener("input", apply);

chips.forEach(chip => {
  chip.addEventListener("click", () => {
    chips.forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
    category = chip.dataset.category;
    apply();
  });
});
