/* Instant navigation: start fetching a page as soon as the pointer hovers a
   link (or a finger touches it), so the click feels immediate. */

const seen = new Set();

function warm(event) {
  const a = event.target.closest && event.target.closest("a[href]");
  if (!a || a.origin !== location.origin || a.pathname === location.pathname || seen.has(a.href)) return;

  seen.add(a.href);
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = a.href;
  document.head.appendChild(link);
}

document.addEventListener("pointerover", warm, { passive: true });
document.addEventListener("touchstart", warm, { passive: true });
