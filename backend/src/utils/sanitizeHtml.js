const sanitize = require("sanitize-html");

const ALLOWED_TAGS = ["p", "br", "strong", "em", "ul", "ol", "li"];

function sanitizeHtml(html) {
  return sanitize(String(html || ""), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {},
    disallowedTagsMode: "discard",
    allowedSchemes: [],
    enforceHtmlBoundary: true,
  }).trim();
}

module.exports = { ALLOWED_TAGS, sanitizeHtml };
