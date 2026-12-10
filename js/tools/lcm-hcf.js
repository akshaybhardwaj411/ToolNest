import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { textField, actions, parseList } from "../core/ui.js";

const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

export default {
  id: "lcm-hcf",
  name: "LCM and HCF Calculator",
  icon: "🔢",
  category: "Math",
  audience: ["school"],
  description: "Find the LCM and HCF (GCD) of two or more numbers.",
  short: "LCM and HCF of two or more numbers.",
  instructions: "Enter two or more whole numbers separated by commas or spaces. Results update as you type.",
  fields: `
      ${textField("lhNumbers", "Numbers", "e.g. 12, 18, 24", { inputmode: "numeric", autocomplete: "off" })}
      ${actions("Calculate")}
    `,
  live: { watch: ["lhNumbers"], require: ["lhNumbers"] },
  calculate() {
    const nums = parseList($("lhNumbers").value);
    if (nums.length < 2 || nums.some(n => !Number.isInteger(n) || n < 1 || n > 1e9)) {
      return fail("Enter at least two whole numbers between 1 and 1,000,000,000.");
    }
    const hcf = nums.reduce(gcd);
    const gcdBig = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
    const lcm = nums.map(BigInt).reduce((a, b) => a * b / gcdBig(a, b));
    return {
      label: "Result",
      rows: [["HCF (GCD)", String(hcf)], ["LCM", lcm.toString()]],
      copy: `Numbers: ${nums.join(", ")}\nHCF: ${hcf}\nLCM: ${lcm}`
    };
  }
};
