const createDOMPurify = require("dompurify");
const { JSDOM } = require("jsdom");

const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window);

function sanitizeHtml(html) {
  return DOMPurify.sanitize(String(html || ""));
}

module.exports = { sanitizeHtml };
