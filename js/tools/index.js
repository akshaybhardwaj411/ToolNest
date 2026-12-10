/* TOOL REGISTRY - the single source of truth.
   To add a tool: create js/tools/<id>.js, import it here and add it to `tools`,
   then run `npm run build`. Its card, its page and its place in each section
   are generated from the fields below.

   Required fields: id, name, icon, category, audience, description, short,
   instructions, fields.   audience: any of "school" | "college" | "professional"
   (the first one is the tool's main section, used for colour and breadcrumbs). */

import { sections } from "../sections.js";

import percentage from "./percentage.js";
import scientific from "./scientific.js";
import unitConverter from "./unit-converter.js";
import lcmHcf from "./lcm-hcf.js";
import quadratic from "./quadratic.js";
import stats from "./stats.js";
import multiplication from "./multiplication-table.js";
import primeFactors from "./prime-factors.js";
import roman from "./roman-numerals.js";
import percentChange from "./percent-change.js";
import age from "./age.js";
import date from "./date.js";
import examCountdown from "./exam-countdown.js";
import pomodoro from "./pomodoro.js";
import cgpa from "./cgpa.js";
import attendance from "./attendance.js";
import targetMarks from "./target-marks.js";
import citation from "./citation.js";
import words from "./words.js";
import text from "./text.js";
import pdf from "./pdf.js";
import gst from "./gst.js";
import emi from "./emi.js";
import sip from "./sip.js";
import compoundInterest from "./compound-interest.js";
import profitLoss from "./profit-loss.js";
import salary from "./salary.js";
import workHours from "./work-hours.js";
import businessDays from "./business-days.js";
import timezone from "./timezone.js";
import jsonFormatter from "./json-formatter.js";
import base64 from "./base64.js";
import password from "./password.js";
import baseConverter from "./base-converter.js";
import bmi from "./bmi.js";

export const tools = [
  percentage, scientific, unitConverter, lcmHcf, quadratic, stats, multiplication, primeFactors, roman,
  percentChange, age, date, examCountdown, pomodoro, cgpa, attendance, targetMarks, citation,
  words, text, pdf, gst, emi, sip, compoundInterest, profitLoss, salary, workHours, businessDays,
  timezone, jsonFormatter, base64, password, baseConverter, bmi
];

/* Shown as quick links and "Popular tools" on the homepage */
export const popularIds = ["cgpa", "emi", "scientific", "unit-converter", "pdf", "password", "timezone", "pomodoro", "attendance"];

export const getTool = id => tools.find(tool => tool.id === id);

/* Tools shown in a section, in registry order */
export const toolsFor = sectionId => tools.filter(t => t.audience.includes(sectionId));

/* The section a tool "belongs" to for breadcrumbs and colour */
export const mainSection = tool => sections.find(s => s.id === tool.audience[0]);

/* Fixed order for category groups on section pages */
export const categoryOrder = ["Math", "Study", "Productivity", "Finance", "Date & Time", "Text & Code", "Files", "Health"];
