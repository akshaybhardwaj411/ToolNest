/* Entry for every tool page: <body data-tool="<id>"> */
import "../core/theme.js";
import { getTool } from "../tools/index.js";
import { mountTool } from "../core/tool-runtime.js";

const tool = getTool(document.body.dataset.tool);

if (tool) mountTool(tool);
