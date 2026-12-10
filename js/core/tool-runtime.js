import { $ } from "./dom.js";
import { createResultPanel } from "./result.js";

/* Restore every field to its original (HTML default) state */
function resetFields(root) {
  root.querySelectorAll("input, textarea").forEach(field => {
    if (field.type === "checkbox" || field.type === "radio") {
      field.checked = field.defaultChecked;
    } else {
      field.value = field.defaultValue;
    }
  });

  root.querySelectorAll("select").forEach(select => {
    const index = [...select.options].findIndex(option => option.defaultSelected);
    select.selectedIndex = index >= 0 ? index : 0;
  });
}

/* Wire up one tool on its page. The page HTML (fields, buttons, result
   panel) is already rendered by the build script - this only adds behaviour.

   Tool contract (see js/tools/*.js):
     calculate()  -> { main, sub, copy, label? }   used by #calculate and live mode
     live         -> { watch: [ids], require: [ids] }  recalculate while typing
     mount(ctx)   -> optional hook for custom tools; ctx = { result, onReset }
*/
export function mountTool(tool) {
  const result = createResultPanel();
  const resetHooks = [];
  const ctx = { result, onReset: fn => resetHooks.push(fn) };

  const calculateButton = $("calculate");
  if (calculateButton && tool.calculate) {
    calculateButton.addEventListener("click", () => {
      result.show(tool.calculate());
    });
  }

  const resetButton = $("reset");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      resetFields($("toolFields"));
      result.reset();
      resetHooks.forEach(fn => fn());
    });
  }

  if (tool.live && tool.calculate) {
    const run = () => {
      const filled = tool.live.require.every(id => $(id).value.trim() !== "");
      if (filled) {
        result.show(tool.calculate());
      } else {
        result.reset();
      }
    };

    tool.live.watch.forEach(id => {
      $(id).addEventListener("input", run);
      $(id).addEventListener("change", run);
    });
  }

  if (tool.mount) tool.mount(ctx);
}
