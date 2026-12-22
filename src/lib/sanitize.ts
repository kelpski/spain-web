import sanitizeHtml from "sanitize-html";

/** Applied when staff save rich text and again when it is shown. */
export const cleanHtml = (html: string) =>
  sanitizeHtml(html ?? "", {
    allowedTags: ["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "blockquote", "br", "hr"],
    allowedAttributes: { a: ["href", "target", "rel"], h2: ["id"], h3: ["id"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    transformTags: {
      h1: "h2", h4: "h3", b: "strong", i: "em",
      a: (tag, attribs) => ({ tagName: "a", attribs: { href: attribs.href ?? "", ...(/^https?:/.test(attribs.href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {}) } }),
    },
  });
