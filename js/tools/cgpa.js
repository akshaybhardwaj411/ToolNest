import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { actions, clean } from "../core/ui.js";

const GRADES = [["10", "O (10)"], ["9", "A+ (9)"], ["8", "A (8)"], ["7", "B+ (7)"], ["6", "B (6)"], ["5", "C (5)"], ["4", "P (4)"], ["0", "F (0)"]];

const row = i => `
        <div class="subject-row">
          <input class="field" type="text" placeholder="Subject ${i}" data-f="name" aria-label="Subject ${i} name">
          <input class="field" type="number" placeholder="Credits" min="0" step="0.5" data-f="credits" aria-label="Subject ${i} credits">
          <select class="field" data-f="grade" aria-label="Subject ${i} grade">
            ${GRADES.map(([v, l]) => `<option value="${v}"${v === "10" ? " selected" : ""}>${l}</option>`).join("")}
          </select>
        </div>`;

export default {
  id: "cgpa",
  name: "SGPA and CGPA Calculator",
  icon: "🎯",
  category: "Study",
  audience: ["college"],
  description: "Work out your semester SGPA, update your cumulative CGPA and convert it to percentage.",
  short: "SGPA for a semester, updated CGPA and approximate percentage.",
  instructions: "Add each subject with its credits and grade point (10-point scale). To update your CGPA, also enter your earlier CGPA and the credits it covers. The percentage uses CGPA × 9.5, which many universities use. Check your own university's rule.",
  fields: `
      <div class="field-label">Subjects</div>
      <div id="cgSubjects">${[1, 2, 3, 4, 5].map(row).join("")}</div>
      <button type="button" class="btn btn-outline" id="cgAdd">Add subject</button>

      <div class="field-label">Earlier result (optional)</div>
      <div class="grid-2">
        <input class="field" type="number" id="cgPrev" placeholder="Previous CGPA" min="0" max="10" step="0.01" aria-label="Previous CGPA">
        <input class="field" type="number" id="cgPrevCredits" placeholder="Credits so far" min="0" step="0.5" aria-label="Credits completed so far">
      </div>
      ${actions("Calculate")}
    `,
  calculate() {
    let credits = 0, points = 0;
    for (const r of document.querySelectorAll(".subject-row")) {
      const c = Number(r.querySelector('[data-f="credits"]').value);
      if (!c) continue;
      credits += c; points += c * Number(r.querySelector('[data-f="grade"]').value);
    }
    if (!credits) return fail("Enter credits for at least one subject.");

    const sgpa = points / credits;
    const rows = [["SGPA", sgpa.toFixed(2)], ["Credits this semester", String(clean(credits))]];
    let cgpa = sgpa;

    const prev = Number($("cgPrev").value), prevC = Number($("cgPrevCredits").value);
    if ($("cgPrev").value !== "" && prevC > 0) {
      if (prev > 10) return fail("Previous CGPA cannot be more than 10.");
      cgpa = (prev * prevC + points) / (prevC + credits);
      rows.push(["Updated CGPA", cgpa.toFixed(2)]);
    }
    rows.push(["Approx. percentage (×9.5)", (cgpa * 9.5).toFixed(2) + "%"]);
    return { label: "Your result", main: (prev >= 0 && $("cgPrev").value !== "" && prevC > 0 ? cgpa : sgpa).toFixed(2), sub: $("cgPrev").value !== "" && prevC > 0 ? "Updated CGPA" : "SGPA", rows, copy: rows.map(r => r.join(": ")).join("\n") };
  },
  mount({ result, onReset }) {
    let count = 5;
    $("cgAdd").addEventListener("click", () => {
      count++;
      $("cgSubjects").insertAdjacentHTML("beforeend", row(count));
    });
    onReset(() => {
      document.querySelectorAll(".subject-row").forEach((r, i) => { if (i >= 5) r.remove(); });
      count = 5;
    });
    $("toolFields").addEventListener("input", () => {
      const any = [...document.querySelectorAll('[data-f="credits"]')].some(i => i.value);
      if (any) result.show(this.calculate());
    });
    $("toolFields").addEventListener("change", () => {
      const any = [...document.querySelectorAll('[data-f="credits"]')].some(i => i.value);
      if (any) result.show(this.calculate());
    });
  }
};
