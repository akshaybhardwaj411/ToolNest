# ToolNest
Free tools for school students, college students and working professionals.
Static site, zero dependencies, everything runs in the browser.

## Structure
```
index.html                         homepage (3 sections + search)
school/  college/  professionals/  one page per audience
tools/<id>/index.html              one page per tool (35 tools)
about.html contact.html privacy.html   (pdf-toolkit.html redirects to tools/pdf/)

css/    base (tokens, header, footer) · home (home + section pages) · tool · content
js/
  sections.js        the three audiences
  tools/             one module per tool + index.js (registry)
  core/              dom · result · theme · tool-runtime · ui (form helpers)
  pages/             home · section · tool · static   (page entry points)
content/             about / contact / privacy page bodies
scripts/build.mjs    generates every HTML page from the registry
```

## Add a tool
1. Create `js/tools/<id>.js` (copy a small one such as `lcm-hcf.js`). Export:
   `id, name, icon, category, audience, description, short, instructions, fields`
   plus `calculate()` and optionally `live: { watch, require }`, `mount(ctx)`, `scripts: [url]`.
   `audience` is any of `"school" | "college" | "professional"`; the first is the main section (colour, breadcrumb).
   `calculate()` returns `{ label?, main?, sub?, rows?: [[k, v]], pre?, copy? }`; use `fail(msg)` for errors.
2. Import it in `js/tools/index.js` and add it to `tools`.
3. `npm run build`. The card, the page and its place in each section are generated.

## Edit pages / header / footer
Edit `content/<page>.html` or `scripts/build.mjs`, then rebuild.

## Run locally
ES modules need a server (not file://): `npm run serve` -> http://localhost:8080
Works as-is on GitHub Pages, Netlify, Vercel and Cloudflare.
