const { sanitize } = require("express-mongo-sanitize");

// express-mongo-sanitize's own middleware reassigns req.query, which is a
// getter-only property under Express 5 and throws on every request that has
// a query string. Sanitize body/params in place (safe, no reassignment) and
// replace the query getter via defineProperty instead of `req.query = ...`.
function sanitizeMongo(req, res, next) {
  if (req.body) sanitize(req.body);
  if (req.params) sanitize(req.params);

  if (req.query) {
    const cleanQuery = sanitize({ ...req.query });
    Object.defineProperty(req, "query", {
      value: cleanQuery,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  return next();
}

module.exports = sanitizeMongo;
