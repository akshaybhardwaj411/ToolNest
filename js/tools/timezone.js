import { $ } from "../core/dom.js";
import { fail } from "../core/result.js";
import { selectField, actions } from "../core/ui.js";

export const ZONES = [
  ["Asia/Kolkata", "India (IST)"], ["UTC", "UTC"], ["Europe/London", "London"], ["Europe/Berlin", "Berlin, Paris"],
  ["Asia/Dubai", "Dubai"], ["Asia/Singapore", "Singapore"], ["Asia/Tokyo", "Tokyo"], ["Australia/Sydney", "Sydney"],
  ["America/New_York", "New York"], ["America/Chicago", "Chicago"], ["America/Los_Angeles", "Los Angeles"]
];

/* offset (ms) of `tz` from UTC at the given instant */
function offsetAt(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric"
  }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

/* wall-clock "YYYY-MM-DDTHH:MM" in tz -> UTC ms */
export function zonedToUtc(local, tz) {
  const guess = Date.parse(local + ":00Z");
  const first = guess - offsetAt(guess, tz);
  return guess - offsetAt(first, tz);
}

export default {
  id: "timezone",
  name: "Time Zone Converter",
  icon: "🌍",
  category: "Date & Time",
  audience: ["professional"],
  description: "Convert a meeting time to several time zones at once, including daylight saving.",
  short: "One meeting time, shown in several time zones.",
  instructions: "Enter the date and time and the zone it is in. You get the same moment in major business time zones, with daylight saving handled for you.",
  fields: `
      <label class="field-label" for="tzWhen">Date and time</label>
      <input class="field" type="datetime-local" id="tzWhen">
      ${selectField("tzFrom", "In this time zone", ZONES, "Asia/Kolkata")}
      ${actions("Convert")}
    `,
  live: { watch: ["tzWhen", "tzFrom"], require: ["tzWhen"] },
  calculate() {
    const when = $("tzWhen").value;
    if (!when) return fail("Pick a date and time.");
    const utc = zonedToUtc(when, $("tzFrom").value);
    const f = tz => new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short"
    }).format(new Date(utc));
    const rows = ZONES.map(([tz, name]) => [name, f(tz)]);
    return { label: "Same moment worldwide", rows, copy: rows.map(r => r.join(": ")).join("\n") };
  },
  mount() {
    const now = new Date(), pad = n => String(n).padStart(2, "0");
    $("tzWhen").value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    try {
      const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (mine && !ZONES.some(([z]) => z === mine)) {
        $("tzFrom").insertAdjacentHTML("afterbegin", `<option value="${mine}">Your device (${mine})</option>`);
      }
      if (mine) $("tzFrom").value = mine;
    } catch (e) {}
  }
};
