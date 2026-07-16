const { fail } = require("./apiResponse");

const FOREIGN_QUOTE_MESSAGE =
  "Esta solicitud está asignada a otro responsable";

function isAdvisor(user) {
  return user?.role === "asesor";
}

function isQuoteAssignedToUser(quote, user) {
  const assignedId = quote?.assignedTo?._id || quote?.assignedTo;
  const userId = user?._id || user?.id;

  return Boolean(
    assignedId &&
      userId &&
      String(assignedId) === String(userId)
  );
}

function enforceQuoteAccess(req, res, quote) {
  if (isAdvisor(req.user) && !isQuoteAssignedToUser(quote, req.user)) {
    fail(res, FOREIGN_QUOTE_MESSAGE, 403);
    return false;
  }

  return true;
}

module.exports = {
  FOREIGN_QUOTE_MESSAGE,
  isAdvisor,
  isQuoteAssignedToUser,
  enforceQuoteAccess,
};
