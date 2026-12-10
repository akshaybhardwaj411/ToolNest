/* The three audiences ToolNest is organised around.
   `id` is what a tool lists in its `audience` array; `slug` is the URL. */

export const sections = [
  {
    id: "school",
    slug: "school",
    name: "School students",
    short: "School",
    icon: "✏️",
    paper: "ruled",
    headline: "Homework and exam prep, sorted.",
    description: "Maths helpers, unit converters and study timers for classes 6 to 12.",
    seo: "Free online tools for school students: scientific calculator, percentage, LCM and HCF, quadratic solver, unit converter, study timer and more."
  },
  {
    id: "college",
    slug: "college",
    name: "College students",
    short: "College",
    icon: "🎓",
    paper: "graph",
    headline: "Semester tools that do the maths for you.",
    description: "CGPA, attendance, target marks, citations and everyday tools for coursework.",
    seo: "Free online tools for college students: CGPA calculator, attendance calculator, target marks, citation generator, PDF merge, stats and more."
  },
  {
    id: "professional",
    slug: "professionals",
    name: "Working professionals",
    short: "Professionals",
    icon: "💼",
    paper: "ledger",
    headline: "Quick numbers for work and money.",
    description: "EMI, SIP, GST, salary, time zones, JSON and other tools for the working day.",
    seo: "Free online tools for working professionals: EMI, SIP, GST, salary calculator, time zone planner, JSON formatter, password generator and more."
  }
];

export const getSection = id => sections.find(s => s.id === id);
