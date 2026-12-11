/* ToolNest static site generator (zero dependencies).
   Run:  node scripts/build.mjs   (or: npm run build)

   Inputs : js/sections.js, js/tools/index.js (registry), content/*.html
   Outputs: index.html, school/ college/ professionals/ pages,
            tools/<id>/index.html, about/contact/privacy.html,
            pdf-toolkit.html (redirect)
   Generated files are committed, so the site deploys as plain static files. */

import { writeFile, readFile, mkdir, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = p => import(pathToFileURL(join(ROOT, p)).href);

const { PLACEHOLDER_HTML } = await load("js/core/result.js");
const { sections, getSection } = await load("js/sections.js");
const { tools, toolsFor, mainSection, categoryOrder, popularIds, getTool } = await load("js/tools/index.js");

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sectionUrl = (s, root) => `${root}${s.slug}/`;
const toolUrl = (t, root) => `${root}tools/${t.id}/`;

/* ---------- shared layout ---------- */

function layout({ root, title, description, body, script, section = null, current = null, toolId = null, preload = [], extraBody = "" }) {
  const nav = sections.map(s =>
    `<a class="nav-link" href="${sectionUrl(s, root)}"${current === s.id ? ' aria-current="page"' : ""}>${esc(s.short)}</a>`
  ).join("\n        ");

  const footSections = sections.map(s =>
    `<li><a href="${sectionUrl(s, root)}">${esc(s.name)}</a></li>`).join("\n          ");

  /* start fetching every module this page needs in parallel, not one after another */
  const modules = ["pages/" + script, "core/boot", "core/theme", "core/prefetch", ...preload];
  const preloads = [...new Set(modules)].map(m => `  <link rel="modulepreload" href="${root}js/${m}.js">`).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#070a13">
  <link rel="manifest" href="${root}manifest.webmanifest">
  <link rel="icon" href="${root}icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}icons/apple-touch-icon.png">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <script>try{var t=localStorage.getItem("toolnest-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}</script>
  <link rel="stylesheet" href="${root}css/app.css">
${preloads}
</head>

<body${section ? ` data-section="${section}"` : ""}${toolId ? ` data-tool="${toolId}"` : ""}>

  <header class="topbar">
    <nav class="nav" aria-label="Main">
      <a href="${root}index.html" class="logo"><span class="logo-mark" aria-hidden="true">T</span><span class="logo-text">ToolNest</span></a>

      <div class="nav-right">
        ${nav}
        <button class="theme-btn" id="themeBtn" aria-label="Switch between light and dark theme">☀</button>
      </div>
    </nav>
  </header>

${body}

  <footer>
    <div class="footer-inner">
      <div>
        <div class="logo"><span class="logo-mark" aria-hidden="true">T</span>ToolNest</div>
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

  <nav class="tabbar" aria-label="App navigation">
    <a class="tab" href="${root}index.html"${current === "home" ? ' aria-current="page"' : ""}><span aria-hidden="true">🏠</span>Home</a>
${sections.map(s => `    <a class="tab" href="${sectionUrl(s, root)}"${current === s.id ? ' aria-current="page"' : ""}><span aria-hidden="true">${s.icon}</span>${s.id === "professional" ? "Work" : esc(s.short)}</a>`).join("\n")}
    <a class="tab" href="${root}index.html#search"><span aria-hidden="true">🔎</span>Search</a>
  </nav>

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

const card = (t, root, { tag = false } = {}) => `<li><a class="tool-card" href="${toolUrl(t, root)}" data-tint="${mainSection(t).id}" data-text="${esc((t.name + " " + t.short + " " + t.category).toLowerCase())}">
        <span class="tool-ico" aria-hidden="true">${t.icon}</span>
        <span class="tool-text"><strong>${esc(t.name)}</strong><span>${esc(t.short)}</span></span>${tag ? `
        <span class="tag-section" data-tint="${mainSection(t).id}">${esc(mainSection(t).short)}</span>` : ""}
      </a></li>`;

/* ---------- homepage ---------- */

async function buildHome() {
  const root = "./";
  const popular = popularIds.map(getTool);

  const audiences = sections.map(s => {
    const list = toolsFor(s.id);
    return `        <a class="aud" data-tint="${s.id}" href="${sectionUrl(s, root)}">
          <span class="aud-ico" aria-hidden="true">${s.icon}</span>
          <h2>${esc(s.name)}</h2>
          <p>${esc(s.description)}</p>
          <ul>
            ${list.slice(0, 4).map(t => `<li>${t.icon} ${esc(t.name)}</li>`).join("\n            ")}
          </ul>
          <span class="aud-cta">Browse ${list.length} tools</span>
        </a>`;
  }).join("\n");

  const body = `  <main>
    <section class="hero container">
      <h1>Free tools for school, college and work.</h1>
      <p>Calculators, converters and study helpers that run in your browser. No signup, no waiting.</p>

      <div class="search-wrap">
        <label class="sr-only" for="search">Search ${tools.length} tools</label>
        <input class="search" id="search" type="search" placeholder="Search ${tools.length} tools, like CGPA, EMI or unit converter" autocomplete="off">
      </div>

      <div class="quick">
        Popular:
        ${popular.slice(0, 5).map(t => `<a href="${toolUrl(t, root)}">${esc(t.name)}</a>`).join("\n        ")}
      </div>
    </section>

    <div class="container">
      <section id="searchResults" hidden aria-live="polite">
        <h2>Search results</h2>
        <ul class="tool-grid">
          ${tools.map(t => card(t, root, { tag: true })).join("\n          ")}
        </ul>
        <p class="empty" id="empty" hidden>No tool matches that. Try a shorter word, like "loan" or "marks".</p>
      </section>

      <div id="browse">
        <section class="audiences" aria-label="Tools by audience">
${audiences}
        </section>

        <section class="block">
          <h2>Popular tools</h2>
          <ul class="tool-grid">
            ${popular.map(t => card(t, root)).join("\n            ")}
          </ul>
        </section>

        <section class="facts">
          <div class="fact"><h3>Free, no signup</h3><p>Open a tool and use it. No accounts and no limits.</p></div>
          <div class="fact"><h3>Private by design</h3><p>Calculations and files stay in your browser. Nothing you type is sent to a server.</p></div>
          <div class="fact"><h3>Built for your phone</h3><p>Every tool works on a small screen, so it is handy in class or on the move.</p></div>
        </section>
      </div>
    </div>
  </main>`;

  await write("index.html", layout({
    root,
    current: "home",
    title: "ToolNest - Free Tools for School, College and Work",
    description: "Free online tools for school students, college students and working professionals: calculators, converters, study timers, PDF tools and more.",
    body,
    script: "home",
    preload: ["core/dom"]
  }));
}

/* ---------- section pages ---------- */

async function buildSection(s) {
  const root = "../";
  const list = toolsFor(s.id);
  const cats = categoryOrder.filter(c => list.some(t => t.category === c));

  const groups = cats.map(c => `      <section class="group" data-category="${esc(c)}">
        <h2>${esc(c)}</h2>
        <ul class="tool-grid">
          ${list.filter(t => t.category === c).map(t => card(t, root)).join("\n          ")}
        </ul>
      </section>`).join("\n\n");

  const others = sections.filter(o => o.id !== s.id).map(o =>
    `<li><a href="${sectionUrl(o, root)}">${o.icon} ${esc(o.name)}</a></li>`).join("");

  const body = `  <main>
    <section class="section-head container">
      <ol class="crumbs"><li><a href="${root}index.html">Home</a></li><li>${esc(s.name)}</li></ol>
      <div class="head-row">
        <span class="aud-ico" data-tint="${s.id}" aria-hidden="true">${s.icon}</span>
        <h1>${esc(s.headline)}</h1>
      </div>
      <p>${esc(s.description)} ${list.length} free tools.</p>

      <div class="section-bar">
        <div class="search-wrap">
          <label class="sr-only" for="search">Search ${esc(s.short.toLowerCase())} tools</label>
          <input class="search" id="search" type="search" placeholder="Search ${esc(s.short.toLowerCase())} tools" autocomplete="off">
        </div>
        <div class="chips" id="chips" role="group" aria-label="Filter by type">
          <button type="button" class="chip" data-category="All" aria-pressed="true">All</button>
          ${cats.map(c => `<button type="button" class="chip" data-category="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("\n          ")}
        </div>
      </div>
    </section>

    <div class="container">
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
    body,
    script: "section",
    section: s.id,
    current: s.id,
    preload: ["core/dom"]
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
      <div class="also-in">Also useful for${also.map(s => `<a href="${sectionUrl(s, root)}">${esc(s.name.toLowerCase())}</a>`).join("")}</div>` : ""}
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
      <ul class="tool-grid">
        ${related.map(r => card(r, root)).join("\n        ")}
      </ul>
    </section>
  </main>`;

  await write(`tools/${t.id}/index.html`, layout({
    root,
    current: mainSection(t).id,
    title: `${t.name} - Free Online Tool | ToolNest`,
    description: t.description,
    body,
    script: "tool",
    section: main.id,
    toolId: t.id,
    preload: ["core/dom", "core/result", "core/tool-runtime", `tools/${t.id}`,
      ...((await readFile(join(ROOT, `js/tools/${t.id}.js`), "utf8")).includes("core/ui.js") ? ["core/ui"] : [])],
    /* classic scripts (e.g. pdf-lib) are deferred so they never block rendering */
    extraBody: (t.scripts || []).map(src => `  <script src="${src}" defer></script>\n`).join("")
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

/* ---------- service worker (offline + instant repeat visits) ---------- */

async function walk(dir, out = []) {
  for (const e of await readdir(join(ROOT, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) await walk(rel, out); else out.push(rel);
  }
  return out;
}

const precache = [];
for (const dir of ["", "css", "js", "icons", "tools", "school", "college", "professionals"]) {
  if (dir === "") {
    for (const e of await readdir(ROOT, { withFileTypes: true }))
      if (e.isFile() && /\.(html|webmanifest)$/.test(e.name)) precache.push(e.name);
  } else precache.push(...await walk(dir));
}
const files = [...new Set(precache)].filter(f => f !== "pdf-toolkit.html" && !f.endsWith(".svg") || f.startsWith("icons/")).sort();

const hash = createHash("sha1");
for (const f of files) hash.update(f).update(await readFile(join(ROOT, f)));
const version = hash.digest("hex").slice(0, 10);

await write("sw.js", `/* Generated by scripts/build.mjs - do not edit. */
const VERSION = "toolnest-${version}";
const FILES = ${JSON.stringify(files, null, 2)};

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(FILES.map(f => new URL(f, self.registration.scope).href)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  /* Our own files: cache first (instant), fall back to network */
  if (url.origin === location.origin) {
    /* /tools/emi/ is stored as /tools/emi/index.html */
    const key = url.pathname.endsWith("/") ? new URL("index.html", url).href : url.href;
    event.respondWith(
      caches.match(key, { ignoreSearch: true }).then(hit => hit || fetch(req).catch(() =>
        req.mode === "navigate" ? caches.match(new URL("index.html", self.registration.scope).href) : Response.error()
      ))
    );
    return;
  }

  /* Other sites (the pdf-lib library): use the copy we saved, refresh it in the background */
  event.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req).then(hit => {
        const fresh = fetch(req).then(res => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || fresh;
      })
    )
  );
});
`);

console.log(`Done: ${tools.length} tools, ${sections.length} sections, ${files.length} files cached offline.`);
