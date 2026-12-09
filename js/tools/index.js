/* TOOL REGISTRY - the single source of truth.
   To add a tool: create js/tools/<id>.js, import it here, add it to `tools`,
   then run `npm run build`. The homepage card and the tool's own page
   (tools/<id>/index.html) are generated automatically. */

import age from "./age.js";
import gst from "./gst.js";
import percentage from "./percentage.js";
import words from "./words.js";
import date from "./date.js";
import bmi from "./bmi.js";
import text from "./text.js";
import pdf from "./pdf.js";

export const tools = [age, gst, percentage, words, date, bmi, text, pdf];

/* Homepage filter chips: [filter value, label] */
export const categories = [
  ["All", "All tools"],
  ["Calculators", "Calculators"],
  ["Student", "Student"],
  ["Finance", "Finance"],
  ["Text", "Text tools"],
  ["Date", "Date & time"],
  ["PDF", "PDF tools"]
];

export const getTool = id => tools.find(tool => tool.id === id);
