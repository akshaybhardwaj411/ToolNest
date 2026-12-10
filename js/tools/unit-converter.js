import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { numberField, selectField, actions, clean } from "../core/ui.js";

/* factor = how many base units in one of this unit */
const GROUPS = {
  length: { label: "Length", units: { mm: ["Millimetre", 0.001], cm: ["Centimetre", 0.01], m: ["Metre", 1], km: ["Kilometre", 1000], in: ["Inch", 0.0254], ft: ["Foot", 0.3048], yd: ["Yard", 0.9144], mi: ["Mile", 1609.344] } },
  mass: { label: "Mass", units: { mg: ["Milligram", 1e-6], g: ["Gram", 0.001], kg: ["Kilogram", 1], t: ["Tonne", 1000], oz: ["Ounce", 0.028349523125], lb: ["Pound", 0.45359237] } },
  temperature: { label: "Temperature", units: { c: ["Celsius", 0], f: ["Fahrenheit", 0], k: ["Kelvin", 0] } },
  area: { label: "Area", units: { cm2: ["Square centimetre", 1e-4], m2: ["Square metre", 1], ha: ["Hectare", 1e4], km2: ["Square kilometre", 1e6], ft2: ["Square foot", 0.09290304], ac: ["Acre", 4046.8564224] } },
  volume: { label: "Volume", units: { ml: ["Millilitre", 0.001], l: ["Litre", 1], m3: ["Cubic metre", 1000], tsp: ["Teaspoon (US)", 0.00492892159375], tbsp: ["Tablespoon (US)", 0.01478676478125], cup: ["Cup (US)", 0.2365882365], gal: ["Gallon (US)", 3.785411784] } },
  speed: { label: "Speed", units: { ms: ["Metre per second", 1], kmh: ["Kilometre per hour", 1 / 3.6], mph: ["Mile per hour", 0.44704], kn: ["Knot", 1852 / 3600] } },
  time: { label: "Time", units: { s: ["Second", 1], min: ["Minute", 60], h: ["Hour", 3600], d: ["Day", 86400], wk: ["Week", 604800] } },
  data: { label: "Digital storage", units: { bit: ["Bit", 0.125], B: ["Byte", 1], KB: ["Kilobyte", 1024], MB: ["Megabyte", 1024 ** 2], GB: ["Gigabyte", 1024 ** 3], TB: ["Terabyte", 1024 ** 4] } }
};

export function convert(group, from, to, value) {
  if (group === "temperature") {
    const c = from === "c" ? value : from === "f" ? (value - 32) * 5 / 9 : value - 273.15;
    return to === "c" ? c : to === "f" ? c * 9 / 5 + 32 : c + 273.15;
  }
  const u = GROUPS[group].units;
  return value * u[from][1] / u[to][1];
}

const unitOptions = group =>
  Object.entries(GROUPS[group].units).map(([k, [name]]) => [k, name]);

export default {
  id: "unit-converter",
  name: "Unit Converter",
  icon: "📏",
  category: "Math",
  audience: ["school", "college"],
  description: "Convert length, mass, temperature, area, volume, speed, time and data units.",
  short: "Length, mass, temperature, area, volume, speed, time and data.",
  instructions: "Pick what you are measuring, enter a value, then choose the units to convert from and to.",
  fields: `
      ${selectField("ucGroup", "Measuring", Object.entries(GROUPS).map(([k, g]) => [k, g.label]), "length")}
      ${numberField("ucValue", "Value", "e.g. 5", { step: "any" })}
      ${selectField("ucFrom", "From", unitOptions("length"), "km")}
      ${selectField("ucTo", "To", unitOptions("length"), "mi")}
      ${actions("Convert")}
    `,
  live: { watch: ["ucValue", "ucFrom", "ucTo"], require: ["ucValue"] },
  calculate() {
    const value = Number($("ucValue").value);
    const group = $("ucGroup").value;
    const from = $("ucFrom").value;
    const to = $("ucTo").value;

    if ($("ucValue").value === "" || !Number.isFinite(value)) return fail("Enter a number to convert.");
    if (group === "temperature" && from === "k" && value < 0) return fail("Kelvin cannot be below zero.");

    const out = clean(convert(group, from, to, value), 10);
    const names = GROUPS[group].units;
    const text = `${value} ${names[from][0]} = ${out} ${names[to][0]}`;
    return { label: "Converted", main: String(out), sub: text, copy: text };
  },
  mount() {
    const fill = () => {
      const group = $("ucGroup").value;
      const opts = unitOptions(group).map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
      $("ucFrom").innerHTML = opts;
      $("ucTo").innerHTML = opts;
      $("ucTo").selectedIndex = Math.min(1, $("ucTo").options.length - 1);
      $("ucValue").dispatchEvent(new Event("input"));
    };
    $("ucGroup").addEventListener("change", fill);
    $("reset").addEventListener("click", () => setTimeout(fill, 0));
  }
};
