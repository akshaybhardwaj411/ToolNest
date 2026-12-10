import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";

export default {
  id: "gst",
  name: "GST Calculator",
  icon: "🧾",
  category: "Finance",
  audience: ["professional"],
  description: "Calculate GST, inclusive and exclusive prices with tax breakdown.",
  short: "Calculate GST and final prices instantly.",
  instructions: "Enter an amount, select GST rate, calculation mode and tax type.",
  fields: `
      <label class="field-label" for="gstAmount">Amount (₹)</label>
      <input class="field" type="number" id="gstAmount" placeholder="e.g. 1000" min="0" step="0.01">

      <label class="field-label" for="gstRate">GST rate</label>
      <select class="field" id="gstRate">
        <option value="5">5%</option>
        <option value="12">12%</option>
        <option value="18" selected>18%</option>
        <option value="28">28%</option>
      </select>

      <label class="field-label" for="gstMode">Calculation mode</label>
      <select class="field" id="gstMode">
        <option value="exclusive">Add GST (Exclusive)</option>
        <option value="inclusive">Remove GST (Inclusive)</option>
      </select>

      <label class="field-label" for="gstType">Tax type</label>
      <select class="field" id="gstType">
        <option value="intra">CGST + SGST</option>
        <option value="inter">IGST</option>
      </select>

      <div class="action-row">
        <button class="btn btn-primary" id="calculate">Calculate GST</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    `,
  live: {
    watch: ["gstAmount", "gstRate", "gstMode", "gstType"],
    require: ["gstAmount"]
  },
  calculate() {
    const amountValue = $("gstAmount").value;
    const amount = Number(amountValue);
    const rate = Number($("gstRate").value);
    const mode = $("gstMode").value;
    const type = $("gstType").value;

    if (
      amountValue.trim() === "" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return fail("Please enter a valid amount greater than zero.");
    }

    let base;
    let gst;
    let total;

    if (mode === "exclusive") {
      base = amount;
      gst = base * rate / 100;
      total = base + gst;
    } else {
      total = amount;
      base = total / (1 + rate / 100);
      gst = total - base;
    }

    const cgst = type === "intra" ? gst / 2 : 0;
    const sgst = type === "intra" ? gst / 2 : 0;
    const igst = type === "inter" ? gst : 0;

    const money = value => "₹" + value.toFixed(2);

    const breakdown = type === "intra"
      ? `CGST (${rate / 2}%): ${money(cgst)} | SGST (${rate / 2}%): ${money(sgst)}`
      : `IGST (${rate}%): ${money(igst)}`;

    return {
      main: money(total),
      sub: `Base: ${money(base)} | GST: ${money(gst)} | ${breakdown}`,
      copy: `GST Calculation
Mode: ${mode}
Tax type: ${type}
GST rate: ${rate}%
Base amount: ${money(base)}
GST amount: ${money(gst)}
${breakdown}
Final amount: ${money(total)}`
    };
  }
};
