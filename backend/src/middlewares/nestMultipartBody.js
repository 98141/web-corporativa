const qs = require("qs");

function nestMultipartBody(req, res, next) {
  if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
    req.body = qs.parse(qs.stringify(req.body));
  }

  return next();
}

module.exports = nestMultipartBody;
