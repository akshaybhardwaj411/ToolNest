/* ToolNest static site generator (zero dependencies).
   Run:  node scripts/build.mjs   (or: npm run build)

   Inputs : js/tools/*.js (tool registry), content/*.html (page bodies)
   Outputs: index.html, about/contact/privacy.html (+ pdf-toolkit.html redirect), tools/<id>/index.html
   Generated files are committed, so the site deploys as plain static files. */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { PLACEHOLDER_HTML } from "../js/core/result.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { tools, categories } = await import(
  pathToFileURL(join(ROOT, "js/tools/index.js")).href
);

const FONTS =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800" +
  "&family=Space+Grotesk:wght@500;600;700&display=swap";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- shared layout ---------- */

function layout({ root, title, description, css, body, script, bodyAttrs = "", extraHead = "", extraBody = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#f7f7fc">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <script>try{var t=localStorage.getItem("toolnest-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS}">
${css.map(f => `  <link rel="stylesheet" href="${root}css/${f}.css">`).join("\n")}
${extraHead}</head>

<body${bodyAttrs}>

  <header class="topbar">
    <nav class="nav">
      <a href="${root}index.html" class="logo">Tool<span>Nest.</span></a>

      <div class="nav-right">
        <a href="${root}index.html#toolsSection" class="nav-link">Explore Tools</a>
        <a href="${root}about.html" class="nav-link">About</a>
        <button class="theme-btn" id="themeBtn" aria-label="Toggle theme">☾</button>
      </div>
    </nav>
  </header>

${body}

  <footer id="footer">
    <div class="logo">Tool<span>Nest.</span></div>
    <p>Useful tools. A simpler digital life.</p>

    <div class="footer-links">
      <a href="${root}about.html">About</a>
      <a href="${root}privacy.html">Privacy</a>
      <a href="${root}contact.html">Contact</a>
    </div>

    <p>© 2026 ToolNest. All rights reserved.</p>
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

const fragment = name => readFile(join(ROOT, "content", name + ".html"), "utf8");

/* ---------- homepage ---------- */

async function buildHome() {
  const cats = categories.map(([value, label], i) =>
    `          <button class="category${i === 0 ? " active" : ""}" data-category="${esc(value)}">${esc(label)}</button>`
  ).join("\n");

  const cards = tools.map(t => `          <a class="tool-card"
            href="tools/${t.id}/"
            data-name="${esc(t.name.toLowerCase())}"
            data-category="${esc(t.category)}"
            aria-label="Open ${esc(t.name)}">

            <div class="tool-top">
              <div class="tool-icon">${t.icon}</div>
              <span class="arrow">↗</span>
            </div>

            <h3>${esc(t.name)}</h3>
            <p>${esc(t.short)}</p>
            <span class="tool-label">${esc(t.label)}</span>
          </a>`).join("\n\n");

  const body = (await fragment("home"))
    .replace("{{CATEGORIES}}", cats)
    .replace("{{TOOL_CARDS}}", cards)
    .replace("{{TOOL_COUNT}}", tools.length);

  await write("index.html", layout({
    root: "./",
    title: "ToolNest - Free Online Tools & PDF Toolkit",
    description: "ToolNest offers free online calculators, student tools, text converters and PDF tools. Merge and manage PDFs easily on mobile.",
    css: ["base", "home"],
    body,
    script: "home"
  }));
}

/* ---------- one page per tool ---------- */

async function buildToolPage(t) {
  const body = `  <main class="container workspace">

    <a class="back-btn" href="../../index.html">← Back to all tools</a>

    <div class="workspace-heading">
      <div class="eyebrow">TOOLNEST / ${esc(t.label)}</div>
      <h1>${esc(t.name)}</h1>
      <p>${esc(t.description)}</p>
    </div>

    <div class="workspace-layout">

      <div class="workspace-left">

        <section class="panel">
          <div class="panel-heading">
            <div class="tool-icon">${t.icon}</div>
            <div>
              <h3>Enter your details</h3>
              <p>Fill in the information below.</p>
            </div>
          </div>

          <div id="toolFields">${t.fields}</div>

          <p class="hint">
            Your inputs are processed locally in your browser.
          </p>
        </section>

        <section class="quick-card">
          <h4>✦ How it works</h4>
          <p>${esc(t.instructions)}</p>
        </section>

      </div>

      <div class="workspace-right">

        <section class="panel">
          <div class="panel-heading">
            <div class="tool-icon">✨</div>
            <div>
              <h3>Your result</h3>
              <p>Calculated just for you.</p>
            </div>
          </div>

          <div id="resultContent" class="result-placeholder">${PLACEHOLDER_HTML}</div>

          <button class="btn btn-outline hidden" id="copyResult">
            ▣ Copy result
          </button>
        </section>

        <section class="quick-card">
          <h4>🔒 Your privacy matters</h4>
          <p>Your entries stay in your browser. This version does not send calculator inputs to a server.</p>
        </section>

      </div>

    </div>
  </main>`;

  await write(`tools/${t.id}/index.html`, layout({
    root: "../../",
    title: `${t.name} - ToolNest`,
    description: t.description,
    css: ["base", "tool"],
    body,
    script: "tool",
    bodyAttrs: ` data-tool="${t.id}"`,
    /* classic scripts (e.g. pdf-lib) must come before the module entry */
    extraBody: (t.scripts || []).map(src => `  <script src="${src}"></script>\n`).join("")
  }));
}

/* ---------- static pages ---------- */

const pages = [
  { file: "about.html", fragment: "about", title: "About Us - ToolNest",
    description: "About ToolNest - useful online tools for a simpler digital life." },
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
for (const t of tools) await buildToolPage(t);

console.log(`Done: ${tools.length} tools.`);
