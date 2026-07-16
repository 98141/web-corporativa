const path = require("path");
const fs = require("fs");
const Category = require("../models/Category");
const Product = require("../models/Product");
const QuoteRequest = require("../models/QuoteRequest");
const User = require("../models/User");
const { success, fail } = require("../utils/apiResponse");
const { sanitizeString, parseBoolean } = require("../utils/sanitize");
const { sendQuoteNotification } = require("../services/mail.service");
const { buildQuoteListFilter, parsePagination } = require("../utils/quoteFilters");
const { UPLOAD_DIR } = require("../middlewares/quoteUpload");
const {
  getValidTransitions,
  canTransition,
  isTerminalStatus,
} = require("../config/quoteFlow");
const {
  isAdvisor,
  enforceQuoteAccess,
} = require("../utils/quoteAccess");

const FORMULA_LABELS = {
  propia: "propia",
  estandar_naisad: "estandar_naisad",
};

const lightPopulate = [
  { path: "project.category", select: "name slug" },
  { path: "project.product", select: "name slug" },
  { path: "assignedTo", select: "name email avatar" },
];

const detailPopulate = [
  { path: "project.category", select: "name slug active" },
  { path: "project.product", select: "name slug published" },
  { path: "assignedTo", select: "name email avatar" },
  { path: "internalNotes.author", select: "name email avatar" },
  { path: "history.changedBy", select: "name email avatar" },
];

function toQuoteDetailData(quote) {
  const data = quote.toObject();
  data.validTransitions = getValidTransitions(quote.status);
  data.isTerminal = isTerminalStatus(quote.status);
  return data;
}

async function createQuote(req, res, next) {
  try {
    const contact = req.body.contact || {};
    const project = req.body.project || {};

    const categoryId = String(project.category || "").trim();
    const productId = project.product ? String(project.product).trim() : null;

    const category = await Category.findOne({ _id: categoryId, active: true });

    if (!category) {
      return fail(res, "La categoría seleccionada no existe o no está activa", 400);
    }

    let product = null;

    if (productId) {
      product = await Product.findOne({
        _id: productId,
        published: true,
      });

      if (!product) {
        return fail(res, "El producto seleccionado no existe o no está publicado", 400);
      }

      if (product.category.toString() !== category._id.toString()) {
        return fail(
          res,
          "El producto seleccionado no pertenece a la categoría indicada",
          400
        );
      }
    }

    const hasBrandDesignRaw = project.hasBrandDesign;
    const hasBrandDesign =
      hasBrandDesignRaw === undefined || hasBrandDesignRaw === ""
        ? undefined
        : parseBoolean(hasBrandDesignRaw);

    const attachments = (req.files || []).map((file) => ({
      filename: file.originalname,
      path: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    }));

    const quote = await QuoteRequest.create({
      contact: {
        name: sanitizeString(contact.name, { maxLength: 120 }),
        company: sanitizeString(contact.company, { maxLength: 160 }),
        email: sanitizeString(String(contact.email || "").toLowerCase(), {
          maxLength: 160,
        }),
        phone: sanitizeString(contact.phone, { maxLength: 40 }),
        city: sanitizeString(contact.city, { maxLength: 80 }),
        country: sanitizeString(contact.country || "Colombia", { maxLength: 80 }),
      },
      project: {
        category: category._id,
        product: product ? product._id : undefined,
        formulaSource: project.formulaSource,
        estimatedQty: sanitizeString(project.estimatedQty, { maxLength: 80 }),
        presentation: sanitizeString(project.presentation, { maxLength: 120 }),
        packagingType: sanitizeString(project.packagingType, { maxLength: 120 }),
        hasBrandDesign,
        launchDate: project.launchDate || undefined,
        description: sanitizeString(project.description, { maxLength: 2000 }),
        attachments,
      },
      consent: {
        dataProcessing: true,
        privacyPolicy: true,
      },
      status: "nueva",
      history: [
        {
          status: "nueva",
          date: new Date(),
        },
      ],
    });
    req.quoteAttachmentsCommitted = true;

    sendQuoteNotification(quote, {
      categoryName: category.name,
      productName: product?.name,
    })
      .then((mailResult) => {
        if (!mailResult.mailSent) {
          console.error("[quotes] mailSent=false", {
            quoteId: quote._id.toString(),
            reason: mailResult.reason,
          });
        }
      })
      .catch((error) => {
        console.error("[quotes] Error inesperado enviando notificación:", error.message);
      });

    return success(
      res,
      { id: quote._id },
      "Tu solicitud fue enviada. Te contactaremos pronto.",
      201
    );
  } catch (error) {
    return next(error);
  }
}

async function listQuotes(req, res, next) {
  try {
    const filter = await buildQuoteListFilter(req.query);
    if (isAdvisor(req.user)) {
      // D-022: el servidor manda; el asesor no puede ampliar el filtro.
      filter.assignedTo = req.user._id;
    }
    const { page, limit, skip } = parsePagination(req.query);

    const [items, total] = await Promise.all([
      QuoteRequest.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate(lightPopulate),
      QuoteRequest.countDocuments(filter),
    ]);

    const pages = Math.max(1, Math.ceil(total / limit) || 1);

    return success(
      res,
      {
        items,
        total,
        page,
        pages,
      },
      "Solicitudes obtenidas correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function getQuoteStats(req, res, next) {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const [byStatus, monthTotal, mineByStatus, mineMonthTotal] = await Promise.all([
      QuoteRequest.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      QuoteRequest.countDocuments({
        createdAt: { $gte: monthStart, $lt: nextMonthStart },
      }),
      isAdvisor(req.user)
        ? QuoteRequest.aggregate([
            { $match: { assignedTo: req.user._id } },
            { $group: { _id: "$status", count: { $sum: 1 } } },
          ])
        : Promise.resolve([]),
      isAdvisor(req.user)
        ? QuoteRequest.countDocuments({
            assignedTo: req.user._id,
            createdAt: { $gte: monthStart, $lt: nextMonthStart },
          })
        : Promise.resolve(0),
    ]);

    const counts = QuoteRequest.STATUS_VALUES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    byStatus.forEach((row) => {
      if (row._id) {
        counts[row._id] = row.count;
      }
    });

    const mineCounts = QuoteRequest.STATUS_VALUES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    mineByStatus.forEach((row) => {
      if (row._id) {
        mineCounts[row._id] = row.count;
      }
    });

    return success(
      res,
      {
        byStatus: counts,
        monthTotal,
        ...(isAdvisor(req.user)
          ? {
              assignedToMe: {
                byStatus: mineCounts,
                monthTotal: mineMonthTotal,
              },
            }
          : {}),
      },
      "Estadísticas de solicitudes obtenidas"
    );
  } catch (error) {
    return next(error);
  }
}

async function getQuoteById(req, res, next) {
  try {
    const quote = await QuoteRequest.findById(req.params.id).populate(detailPopulate);

    if (!quote) {
      return fail(res, "Solicitud no encontrada", 404);
    }

    if (!enforceQuoteAccess(req, res, quote)) {
      return undefined;
    }

    return success(
      res,
      toQuoteDetailData(quote),
      "Solicitud obtenida correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function updateQuoteStatus(req, res, next) {
  try {
    const quote = await QuoteRequest.findById(req.params.id);

    if (!quote) {
      return fail(res, "Solicitud no encontrada", 404);
    }

    if (!enforceQuoteAccess(req, res, quote)) {
      return undefined;
    }

    if (!canTransition(quote.status, req.body.status)) {
      return fail(
        res,
        `No se puede pasar de ${quote.status} a ${req.body.status}. El flujo es consecutivo.`,
        400
      );
    }

    quote.status = req.body.status;
    quote.history.push({
      status: req.body.status,
      changedBy: req.user._id,
      date: new Date(),
      comment: sanitizeString(req.body.comment, { maxLength: 500 }),
    });

    await quote.save();
    await quote.populate(detailPopulate);

    return success(
      res,
      toQuoteDetailData(quote),
      "Estado actualizado correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

async function addQuoteNote(req, res, next) {
  try {
    const quote = await QuoteRequest.findById(req.params.id);

    if (!quote) {
      return fail(res, "Solicitud no encontrada", 404);
    }

    if (!enforceQuoteAccess(req, res, quote)) {
      return undefined;
    }

    quote.internalNotes.push({
      text: sanitizeString(req.body.text, { maxLength: 1000 }),
      author: req.user._id,
      date: new Date(),
    });

    await quote.save();
    await quote.populate(detailPopulate);

    return success(
      res,
      toQuoteDetailData(quote),
      "Nota agregada correctamente",
      201
    );
  } catch (error) {
    return next(error);
  }
}

async function assignQuote(req, res, next) {
  try {
    const quote = await QuoteRequest.findById(req.params.id);

    if (!quote) {
      return fail(res, "Solicitud no encontrada", 404);
    }

    const assignee = await User.findById(req.body.userId);

    if (!assignee || !assignee.active) {
      return fail(res, "El usuario asignado no existe o no está activo", 400);
    }

    quote.assignedTo = assignee._id;
    await quote.save();
    await quote.populate(detailPopulate);

    return success(
      res,
      toQuoteDetailData(quote),
      "Solicitud asignada correctamente"
    );
  } catch (error) {
    return next(error);
  }
}

function getAttachmentFile(quote, index) {
  const attachment = quote.project.attachments?.[index];
  if (!attachment) {
    return null;
  }

  const uploadsRoot = path.resolve(UPLOAD_DIR);
  const resolvedPath = path.resolve(uploadsRoot, attachment.path || "");

  if (
    resolvedPath !== uploadsRoot &&
    !resolvedPath.startsWith(`${uploadsRoot}${path.sep}`)
  ) {
    return { error: "Ruta de adjunto no permitida" };
  }

  return { attachment, resolvedPath };
}

async function sendQuoteAttachment(req, res, next, { inline = false } = {}) {
  try {
    const quote = await QuoteRequest.findById(req.params.id);

    if (!quote) {
      return fail(res, "Solicitud no encontrada", 404);
    }

    if (!enforceQuoteAccess(req, res, quote)) {
      return undefined;
    }

    const index = Number.parseInt(req.params.index, 10);
    const file = getAttachmentFile(quote, index);
    if (!file) {
      return fail(res, "Adjunto no encontrado", 404);
    }
    if (file.error) {
      return fail(res, file.error, 400);
    }

    const { attachment, resolvedPath } = file;
    if (!fs.existsSync(resolvedPath)) {
      return fail(res, "El archivo adjunto no está disponible", 404);
    }

    if (inline) {
      const safeFilename = path
        .basename(attachment.filename || resolvedPath)
        .replace(/["\r\n]/g, "_");
      res.setHeader("Content-Type", attachment.mimetype || "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${safeFilename}"`
      );
      return res.sendFile(resolvedPath);
    }

    return res.download(resolvedPath, attachment.filename || path.basename(resolvedPath));
  } catch (error) {
    return next(error);
  }
}

async function downloadQuoteAttachment(req, res, next) {
  return sendQuoteAttachment(req, res, next);
}

async function viewQuoteAttachment(req, res, next) {
  return sendQuoteAttachment(req, res, next, { inline: true });
}

function csvEscape(value) {
  const text = value === undefined || value === null ? "" : String(value);
  // Antepone comilla simple si la celda empieza por = + - @ (o tab/CR):
  // evita que Excel/Sheets la interprete como fórmula (CSV/Formula Injection).
  const guarded = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  if (/[",\n\r]/.test(guarded)) {
    return `"${guarded.replace(/"/g, '""')}"`;
  }
  return guarded;
}

async function exportQuotes(req, res, next) {
  try {
    const filter = await buildQuoteListFilter(req.query);

    const quotes = await QuoteRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate(lightPopulate);

    const header = [
      "fecha",
      "empresa",
      "contacto",
      "email",
      "telefono",
      "categoria",
      "producto",
      "origen_formula",
      "cantidad",
      "estado",
      "responsable",
    ];

    const rows = quotes.map((quote) => [
      quote.createdAt ? new Date(quote.createdAt).toISOString() : "",
      quote.contact?.company || "",
      quote.contact?.name || "",
      quote.contact?.email || "",
      quote.contact?.phone || "",
      quote.project?.category?.name || "",
      quote.project?.product?.name || "",
      FORMULA_LABELS[quote.project?.formulaSource] || quote.project?.formulaSource || "",
      quote.project?.estimatedQty || "",
      quote.status || "",
      quote.assignedTo?.name || "",
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(csvEscape).join(","))
      .join("\r\n");

    const bom = "\uFEFF";
    const filename = `cotizaciones-${new Date().toISOString().slice(0, 10)}.csv`;
    const payload = Buffer.from(bom + csv, "utf8");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", payload.length);
    return res.status(200).send(payload);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createQuote,
  listQuotes,
  getQuoteStats,
  getQuoteById,
  updateQuoteStatus,
  addQuoteNote,
  assignQuote,
  downloadQuoteAttachment,
  viewQuoteAttachment,
  exportQuotes,
};
