/* Entry for every tool page: <body data-tool="<id>">.
   Loads ONLY that tool's module (not the whole registry), so a tool page
   needs a handful of small files instead of 40+. */
import "../core/boot.js";
import { mountTool } from "../core/tool-runtime.js";

const id = document.body.dataset.tool;

import(`../tools/${id}.js`)
  .then(module => mountTool(module.default))
  .catch(error => console.error("Could not load tool:", id, error));
