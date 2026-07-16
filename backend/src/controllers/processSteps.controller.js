const ProcessStep = require("../models/ProcessStep");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");
const { moveByDirection } = require("../utils/reorder");

async function listActiveProcessSteps(req, res, next) {
  try {
    const steps = await ProcessStep.find({ active: true }).sort({
      order: 1,
      createdAt: 1,
    });
    return success(res, steps, "Etapas obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function listAllProcessSteps(req, res, next) {
  try {
    const steps = await ProcessStep.find().sort({ order: 1, createdAt: 1 });
    return success(res, steps, "Etapas obtenidas correctamente");
  } catch (error) {
    return next(error);
  }
}

async function createProcessStep(req, res, next) {
  try {
    const step = await ProcessStep.create({
      title: sanitizeString(req.body.title),
      description: sanitizeString(req.body.description || ""),
      icon: sanitizeString(req.body.icon || ""),
      image: sanitizeString(req.body.image || ""),
      order: Number.isInteger(req.body.order) ? req.body.order : 0,
      active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    });
    return success(res, step, "Etapa creada correctamente", 201);
  } catch (error) {
    return next(error);
  }
}

async function updateProcessStep(req, res, next) {
  try {
    const step = await ProcessStep.findById(req.params.id);
    if (!step) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }

    if (req.body.title !== undefined) {
      step.title = sanitizeString(req.body.title);
    }
    if (req.body.description !== undefined) {
      step.description = sanitizeString(req.body.description || "");
    }
    if (req.body.icon !== undefined) {
      step.icon = sanitizeString(req.body.icon || "");
    }
    if (req.body.image !== undefined) {
      step.image = sanitizeString(req.body.image || "");
    }
    if (req.body.order !== undefined) {
      step.order = Number(req.body.order);
    }
    if (req.body.active !== undefined) {
      step.active = Boolean(req.body.active);
    }

    await step.save();
    return success(res, step, "Etapa actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateProcessStepOrder(req, res, next) {
  try {
    const step = await moveByDirection(
      ProcessStep,
      req.params.id,
      req.body.direction
    );
    if (!step) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    return success(res, step, "Orden actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateProcessStepActive(req, res, next) {
  try {
    const step = await ProcessStep.findById(req.params.id);
    if (!step) {
      return fail(
        res,
        "El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.",
        404
      );
    }
    step.active = Boolean(req.body.active);
    await step.save();
    return success(res, step, "Estado actualizado correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listActiveProcessSteps,
  listAllProcessSteps,
  createProcessStep,
  updateProcessStep,
  updateProcessStepOrder,
  updateProcessStepActive,
};
