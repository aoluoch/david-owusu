import DOMPurify from "dompurify";

/** Everything the rich-text editor can produce; anything else is removed. */
const OPTIONS = {
  ALLOWED_TAGS: [
    "p", "br", "div", "span", "b", "strong", "i", "em", "u", "s", "a",
    "ul", "ol", "li", "blockquote", "h2", "h3", "h4", "hr", "code", "pre",
  ],
  ALLOWED_ATTR: ["href", "title"],
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
};

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, OPTIONS);
}
