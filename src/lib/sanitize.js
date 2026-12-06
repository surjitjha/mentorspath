// Allowlist-based HTML sanitization for rendered blog Markdown.
// Strips scripts, iframes, event handlers, and unsafe URLs without native DOM dependencies.

const ALLOWED_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "blockquote", "code", "pre",
  "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "hr", "a",
]);

function cleanHref(raw) {
  const val = String(raw || "").trim();
  if (!val) return "#";
  if (val.startsWith("/") || val.startsWith("#")) return val;
  if (/^https?:\/\//i.test(val) || /^mailto:/i.test(val)) return val;
  return "#";
}

export function sanitizeHtml(html) {
  if (!html) return "";
  let out = String(html);

  // Strip dangerous container tags along with their inner content
  out = out.replace(/<\s*(script|style|iframe|object|embed|svg|math|form|textarea|select|input|button)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
  out = out.replace(/<\s*(script|style|iframe|object|embed|meta|link|base)[^>]*\/?>/gi, "");

  // Strip inline event handlers and unsafe attributes across all remaining tags
  out = out.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, tagName, attrs) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (full.startsWith("</")) return `</${tag}>`;

    if (tag === "a") {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = cleanHref(hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3]) : "#");
      const safeHref = href.replace(/"/g, "&quot;");
      const external = /^https?:\/\//i.test(safeHref);
      return external
        ? `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">`
        : `<a href="${safeHref}">`;
    }

    if (/^h[1-6]$/.test(tag)) {
      const idMatch = attrs.match(/\bid\s*=\s*(?:"([a-z0-9-]+)"|'([a-z0-9-]+)')/i);
      const safeId = idMatch ? (idMatch[1] || idMatch[2]) : "";
      return safeId ? `<${tag} id="${safeId}">` : `<${tag}>`;
    }

    if (tag === "br" || tag === "hr") return `<${tag} />`;
    return `<${tag}>`;
  });

  return out;
}
