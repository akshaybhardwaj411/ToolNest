/* ToolNest static site generator (zero dependencies).
   Run:  node scripts/build.mjs   (or: npm run build)

   Inputs : js/sections.js, js/tools/index.js (registry), content/*.html
   Outputs: index.html, school/ college/ professionals/ pages,
            tools/<id>/index.html, about/contact/privacy.html,
            pdf-toolkit.html (redirect)
   Generated files are committed, so the site deploys as plain static files. */

import { writeFile, readFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = p => import(pathToFileURL(join(ROOT, p)).href);

const { PLACEHOLDER_HTML } = await load("js/core/result.js");
const { sections, getSection } = await load("js/sections.js");
const { tools, toolsFor, mainSection, categoryOrder } = await load("js/tools/index.js");

const FONTS =
  "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700" +
  "&family=JetBrains+Mono:wght@500&family=Young+Serif&display=swap";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sectionUrl = (s, root) => `${root}${s.slug}/`;
const toolUrl = (t, root) => `${root}tools/${t.id}/`;

/* ---------- shared layout ---------- */

function layout({ root, title, description, css, body, script, section = null, current = null, toolId = null, extraBody = "" }) {
  const nav = sections.map(s =>
    `<a class="nav-link" href="${sectionUrl(s, root)}"${current === s.id ? ' aria-current="page"' : ""}><span class="dot dot-${s.id}"></span>${esc(s.short)}</a>`
  ).join("\n        ");

  const footSections = sections.map(s =>
    `<li><a href="${sectionUrl(s, root)}">${esc(s.name)}</a></li>`).join("\n          ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#f2f5fa">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <script>try{var t=localStorage.getItem("toolnest-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS}">
${css.map(f => `  <link rel="stylesheet" href="${root}css/${f}.css">`).join("\n")}
</head>

<body${section ? ` data-section="${section}"` : ""}${toolId ? ` data-tool="${toolId}"` : ""}>

  <header class="topbar">
    <nav class="nav" aria-label="Main">
      <a href="${root}index.html" class="logo"><span class="logo-mark" aria-hidden="true"></span><span class="logo-text">ToolNest</span></a>

      <div class="nav-right">
        ${nav}
        <button class="theme-btn" id="themeBtn" aria-label="Switch between light and dark theme">☾</button>
      </div>
    </nav>
  </header>

${body}

  <footer>
    <div class="footer-inner">
      <div>
        <div class="logo"><span class="logo-mark" aria-hidden="true"></span>ToolNest</div>
        <p>Free tools for school, college and work. They run in your browser and need no signup.</p>
      </div>
      <div>
        <h2>Tools for</h2>
        <ul>
          ${footSections}
        </ul>
      </div>
      <div>
        <h2>ToolNest</h2>
        <ul>
          <li><a href="${root}about.html">About</a></li>
          <li><a href="${root}privacy.html">Privacy</a></li>
          <li><a href="${root}contact.html">Contact</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-base">© 2026 ToolNest. All rights reserved.</div>
  </footer>

${extraBody}  <script type="module" src="${root}js/pages/${script}.js"></script>
</body>
</html>
`;
}

async function write(file, html) {
  const path = join(ROOT, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html);
  console.log("  wrote", file);
}

/* ---------- reusable pieces ---------- */

const row = (t, root, { tag = false } = {}) => `<li><a class="tool-row" href="${toolUrl(t, root)}" data-name="${esc(t.name.toLowerCase())}" data-text="${esc((t.name + " " + t.short + " " + t.category).toLowerCase())}">
        <span class="tool-ico" aria-hidden="true">${t.icon}</span>
        <span class="tool-text"><strong>${esc(t.name)}</strong><span>${esc(t.short)}</span></span>${tag ? `
        <span class="tag-section">${esc(mainSection(t).short)}</span>` : ""}
      </a></li>`;

/* ---------- homepage ---------- */

async function buildHome() {
  const root = "./";

  const sheets = sections.map(s => {
    const list = toolsFor(s.id);
    return `      <article class="sheet" data-section="${s.id}">
        <div class="sheet-head paper-${s.paper}">
          <h2>${esc(s.name)}</h2>
          <p>${esc(s.description)}</p>
        </div>
        <ul class="sheet-body">
          ${list.slice(0, 6).map(t => row(t, root)).join("\n          ")}
        </ul>
        <div class="sheet-foot">
          <a class="sheet-more" href="${sectionUrl(s, root)}">See all ${list.length} tools for ${esc(s.short.toLowerCase())}</a>
        </div>
      </article>`;
  }).join("\n\n");

  const body = `  <main>
    <section class="hero container">
      <h1>Quick tools for homework, exams and work.</h1>
      <p>Calculators, converters and study helpers that run right in your browser. Free, with no signup.</p>

      <div class="search-wrap">
        <label for="search">Search ${tools.length} tools</label>
        <input class="search" id="search" type="search" placeholder="Try CGPA, EMI, unit converter" autocomplete="off">
      </div>
    </section>

    <div class="container">
      <section id="searchResults" hidden aria-live="polite">
        <h2>Search results</h2>
        <ul class="results">
          ${tools.map(t => row(t, root, { tag: true })).join("\n          ")}
        </ul>
        <p class="empty" id="empty" hidden>No tool matches that. Try a shorter word, like "loan" or "marks".</p>
      </section>

      <section class="sheets" id="sheets" aria-label="Tools by audience">
${sheets}
      </section>

      <section class="facts" id="facts">
        <div>
          <h2>Free, no signup</h2>
          <p>Open a tool and use it. There are no accounts and no limits.</p>
        </div>
        <div>
          <h2>Private by design</h2>
          <p>Calculations and files stay in your browser. Nothing you type is sent to a server.</p>
        </div>
        <div>
          <h2>Built for your phone</h2>
          <p>Every tool works on a small screen, so it is handy in class, in the library or on the move.</p>
        </div>
      </section>
    </div>
  </main>`;

  await write("index.html", layout({
    root,
    title: "ToolNest - Free Tools for School, College and Work",
    description: "Free online tools for school students, college students and working professionals: calculators, converters, study timers, PDF tools and more.",
    css: ["base", "home"],
    body,
    script: "home"
  }));
}

/* ---------- section pages ---------- */

async function buildSection(s) {
  const root = "../";
  const list = toolsFor(s.id);
  const cats = categoryOrder.filter(c => list.some(t => t.category === c));

  const groups = cats.map(c => `      <section class="group" data-category="${esc(c)}">
        <h2>${esc(c)}</h2>
        <ul class="row-grid">
          ${list.filter(t => t.category === c).map(t => row(t, root)).join("\n          ")}
        </ul>
      </section>`).join("\n\n");

  const others = sections.filter(o => o.id !== s.id).map(o =>
    `<li><a href="${sectionUrl(o, root)}"><span class="dot dot-${o.id}"></span>${esc(o.name)}</a></li>`).join("");

  const body = `  <main>
    <section class="section-hero paper-${s.paper}">
      <div class="container">
        <ol class="crumbs"><li><a href="${root}index.html">Home</a></li><li>${esc(s.name)}</li></ol>
        <h1>${esc(s.headline)}</h1>
        <p><span class="lede">${esc(s.description)} ${list.length} free tools.</span></p>
      </div>
    </section>

    <div class="container section-tools">
      <div class="section-bar">
        <div class="search-wrap">
          <label for="search">Search ${esc(s.short.toLowerCase())} tools</label>
          <input class="search" id="search" type="search" placeholder="Search by name or topic" autocomplete="off">
        </div>
        <div class="chips" id="chips" role="group" aria-label="Filter by type">
          <button type="button" class="chip" data-category="All" aria-pressed="true">All</button>
          ${cats.map(c => `<button type="button" class="chip" data-category="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("\n          ")}
        </div>
      </div>

${groups}

      <p class="empty" id="empty" hidden>No tool matches that. Try a shorter word.</p>

      <section class="other-sections">
        <h2>Also on ToolNest</h2>
        <ul>${others}</ul>
      </section>
    </div>
  </main>`;

  await write(`${s.slug}/index.html`, layout({
    root,
    title: `Free Tools for ${s.name} - ToolNest`,
    description: s.seo,
    css: ["base", "home", "tool"],
    body,
    script: "section",
    section: s.id,
    current: s.id
  }));
}

/* ---------- one page per tool ---------- */

async function buildToolPage(t) {
  const root = "../../";
  const main = mainSection(t);
  const also = t.audience.slice(1).map(getSection);

  const related = [
    ...toolsFor(main.id).filter(x => x.id !== t.id && x.category === t.category),
    ...toolsFor(main.id).filter(x => x.id !== t.id && x.category !== t.category)
  ].slice(0, 3);

  const body = `  <main class="container workspace">

    <ol class="crumbs">
      <li><a href="${root}index.html">Home</a></li>
      <li><a href="${sectionUrl(main, root)}">${esc(main.name)}</a></li>
      <li>${esc(t.name)}</li>
    </ol>

    <div class="workspace-heading">
      <h1>${esc(t.name)}</h1>
      <p>${esc(t.description)}</p>${also.length ? `
      <div class="also-in">Also useful for${also.map(s => `<a href="${sectionUrl(s, root)}"><span class="dot dot-${s.id}"></span>${esc(s.name.toLowerCase())}</a>`).join("")}</div>` : ""}
    </div>

    <div class="workspace-layout">

      <div class="workspace-left">
        <section class="panel">
          <div class="panel-heading">
            <div class="tool-icon" aria-hidden="true">${t.icon}</div>
            <h2>Your details</h2>
          </div>
          <div class="panel-body">
            <div id="toolFields">${t.fields}</div>
            <p class="hint">Everything is worked out in your browser. Nothing is sent anywhere.</p>
          </div>
        </section>
      </div>

      <div class="workspace-right">
        <section class="panel">
          <div class="panel-heading">
            <div class="tool-icon" aria-hidden="true">✨</div>
            <h2>Result</h2>
          </div>

          <div id="resultContent" class="result-placeholder" aria-live="polite">${PLACEHOLDER_HTML}</div>

          <button class="btn btn-outline hidden" id="copyResult">Copy result</button>
        </section>

        <section class="quick-card">
          <h2>How it works</h2>
          <p>${esc(t.instructions)}</p>
        </section>
      </div>

    </div>

    <section class="related">
      <h2>More ${esc(main.short.toLowerCase())} tools</h2>
      <ul class="row-grid">
        ${related.map(r => row(r, root)).join("\n        ")}
      </ul>
    </section>
  </main>`;

  await write(`tools/${t.id}/index.html`, layout({
    root,
    title: `${t.name} - Free Online Tool | ToolNest`,
    description: t.description,
    css: ["base", "home", "tool"],
    body,
    script: "tool",
    section: main.id,
    toolId: t.id,
    /* classic scripts (e.g. pdf-lib) must come before the module entry */
    extraBody: (t.scripts || []).map(src => `  <script src="${src}"></script>\n`).join("")
  }));
}

/* ---------- static pages ---------- */

const fragment = name => readFile(join(ROOT, "content", name + ".html"), "utf8");

const pages = [
  { file: "about.html", fragment: "about", title: "About Us - ToolNest",
    description: "About ToolNest - free tools for school students, college students and working professionals." },
  { file: "contact.html", fragment: "contact", title: "Contact Us - ToolNest",
    description: "Contact ToolNest for feedback, suggestions or help with a tool." },
  { file: "privacy.html", fragment: "privacy", title: "Privacy Policy - ToolNest",
    description: "How ToolNest handles information when you use our free online tools." }
];

for (const p of pages) {
  await write(p.file, layout({
    root: "./",
    title: p.title,
    description: p.description,
    css: ["base", "content"],
    body: await fragment(p.fragment),
    script: "static"
  }));
}

/* Old standalone PDF page -> now a regular tool */
await write("pdf-toolkit.html", `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=tools/pdf/">
  <link rel="canonical" href="tools/pdf/">
  <title>PDF Toolkit - ToolNest</title>
</head>
<body>
  <p>Moved to <a href="tools/pdf/">PDF Toolkit</a>.</p>
</body>
</html>
`);

await buildHome();
for (const s of sections) await buildSection(s);
for (const t of tools) await buildToolPage(t);

console.log(`Done: ${tools.length} tools, ${sections.length} sections.`);
