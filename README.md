# ToolNest
Free all-in-one online tools platform. Static site, zero dependencies.

## Structure
```
index.html, about.html, contact.html,
privacy.html                       generated pages (pdf-toolkit.html = redirect to tools/pdf/)
tools/<id>/index.html              one real page per tool  -> /tools/gst/
css/    base · home · tool · content
js/
  core/    dom · result · theme · tool-runtime   shared logic
  tools/   one module per tool + index.js (registry)
  pages/   home · tool · static                page entry points
content/   page bodies (home, about, contact, privacy)
scripts/build.mjs                  page generator
```

## Add a new tool
1. Create `js/tools/<id>.js` (copy `age.js`) - export `id, name, icon, category, label, description, short, instructions, fields, calculate()`.
   Optional: `live: { watch, require }` for live results, `mount(ctx)` for custom behaviour, `scripts: [url]` for external libraries (see `pdf.js`).
2. Import it in `js/tools/index.js` and add it to `tools`.
3. `npm run build` (or `node scripts/build.mjs`) - homepage card + tool page are generated.

## Edit a page
Edit `content/<page>.html` (or `scripts/build.mjs` for header/footer/head), then rebuild.

## Run locally
ES modules need a server (not file://): `npm run serve` -> http://localhost:8080
GitHub Pages / Netlify / Vercel work as-is.
