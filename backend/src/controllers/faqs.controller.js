const FAQ = require("../models/FAQ");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");
const { moveByDirection } = require("../utils/reorder");

async function listPublishedFaqs(req, res, next) {
  try {
    const faqs = await FAQ.find({ published: true }).sort({
      order: 1,
      createdAt: 1,
    });
    return success(res, faqs, "Preguntas frecuentes obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllFaqs(req, res, next) {
  try {
    const faqs = await FAQ.find().sort({ order: 1, createdAt: 1 });
    return success(res, faqs, "Preguntas frecuentes obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createFaq(req, res, next) {
  try {
    const faq = await FAQ.create({
      question: sanitizeString(req.body.question),
      answer: sanitizeString(req.body.answer),
      order: Number.isInteger(req.body.order) ? req.body.order : 0,
      published:
        req.body.published !== undefined ? Boolean(req.body.published) : true,
    });
    return success(res, faq, "FAQ creada correctamente", 201);
  } catch (error) {
    return next(error);
  }
}

async function updateFaq(req, res, next) {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }

    if (req.body.question !== undefined) {
      faq.question = sanitizeString(req.body.question);
    }
    if (req.body.answer !== undefined) {
      faq.answer = sanitizeString(req.body.answer);
    }
    if (req.body.order !== undefined) {
      faq.order = Number(req.body.order);
    }
    if (req.body.published !== undefined) {
      faq.published = Boolean(req.body.published);
    }

    await faq.save();
    return success(res, faq, "FAQ actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateFaqPublish(req, res, next) {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    faq.published = Boolean(req.body.published);
    await faq.save();
    return success(res, faq, "Publicación actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateFaqOrder(req, res, next) {
  try {
    const faq = await moveByDirection(FAQ, req.params.id, req.body.direction);
    if (!faq) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    return success(res, faq, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function deleteFaq(req, res, next) {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    faq.published = false;
    await faq.save();
    return success(res, faq, "FAQ despublicada correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listPublishedFaqs,
  listAllFaqs,
  createFaq,
  updateFaq,
  updateFaqPublish,
  updateFaqOrder,
  deleteFaq,
};
