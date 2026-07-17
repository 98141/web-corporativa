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
const {
  getPresentationLabel,
} = require("../config/presentations");

const FORMULA_LABELS = {
  propia: "propia",
  estandar_naisad: "estandar_naisad",
};

const lightPopulate = [
  { path: "project.category", select: "name slug" },
  { path: "project.product", select: "name slug" },
  { path: "project.items.category", select: "name slug" },
  { path: "project.items.products", select: "name slug category" },
  { path: "assignedTo", select: "name email avatar" },
];

const detailPopulate = [
  { path: "project.category", select: "name slug active" },
  { path: "project.product", select: "name slug published" },
  { path: "project.items.category", select: "name slug active" },
  { path: "project.items.products", select: "name slug category published" },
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

    const requestedItems = Array.isArray(project.items) ? project.items : [];
    const categoryIds = requestedItems.map((item) =>
      String(item.category || "").trim()
    );

    if (new Set(categoryIds).size !== categoryIds.length) {
      return fail(
        res,
        "No repitas categorías. Deja cada categoría una sola vez.",
        400
      );
    }

    const totalProducts = requestedItems.reduce(
      (total, item) =>
        total + (Array.isArray(item.products) ? item.products.length : 0),
      0
    );
    if (requestedItems.length > 10 || totalProducts > 30) {
      return fail(
        res,
        requestedItems.length > 10
          ? "Puedes seleccionar máximo 10 categorías. Quita algunas e intenta de nuevo."
          : "Puedes seleccionar máximo 30 productos en total. Quita algunos e intenta de nuevo.",
        400
      );
    }

    const categories = await Category.find({
      _id: { $in: categoryIds },
      active: true,
    });
    if (categories.length !== categoryIds.length) {
      return fail(
        res,
        "Una de las categorías seleccionadas no existe o no está activa. Actualiza la selección e intenta de nuevo.",
        400
      );
    }

    const allProductIds = requestedItems.flatMap((item) =>
      Array.isArray(item.products)
        ? item.products.map((id) => String(id).trim())
        : []
    );
    const uniqueProductIds = [...new Set(allProductIds)];
    const products = uniqueProductIds.length
      ? await Product.find({
          _id: { $in: uniqueProductIds },
          published: true,
          deleted: { $ne: true },
        })
      : [];

    if (products.length !== uniqueProductIds.length) {
      return fail(
        res,
        "Uno de los productos seleccionados no existe o no está publicado. Actualiza la selección e intenta de nuevo.",
        400
      );
    }

    const categoryMap = new Map(
      categories.map((category) => [String(category._id), category])
    );
    const productMap = new Map(
      products.map((product) => [String(product._id), product])
    );
    const items = [];

    for (const requestedItem of requestedItems) {
      const categoryId = String(requestedItem.category);
      const productIds = Array.isArray(requestedItem.products)
        ? requestedItem.products.map(String)
        : [];

      if (new Set(productIds).size !== productIds.length) {
        return fail(
          res,
          "No repitas productos dentro de una misma categoría.",
          400
        );
      }

      for (const productId of productIds) {
        if (String(productMap.get(productId)?.category) !== categoryId) {
          return fail(
            res,
            "Uno de los productos seleccionados no pertenece a la categoría indicada. Corrige la selección e intenta de nuevo.",
            400
          );
        }
      }

      items.push({
        category: categoryMap.get(categoryId)._id,
        products: productIds.map((id) => productMap.get(id)._id),
      });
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
        items,
        presentations: Array.isArray(project.presentations)
          ? project.presentations
          : [],
        presentationOther: project.presentations?.includes("otra")
          ? sanitizeString(project.presentationOther, { maxLength: 100 })
          : undefined,
        formulaSource: project.formulaSource,
        estimatedQty: sanitizeString(project.estimatedQty, { maxLength: 80 }),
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
      items: items.map((item) => ({
        categoryName: categoryMap.get(String(item.category)).name,
        productNames: item.products.map(
          (productId) => productMap.get(String(productId)).name
        ),
      })),
      presentations: (quote.project.presentations || []).map((value) =>
        value === "otra" && quote.project.presentationOther
          ? `Otra: ${quote.project.presentationOther}`
          : getPresentationLabel(value)
      ),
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

function getQuoteRequestedItems(quote) {
  if (quote.project?.items?.length) {
    return quote.project.items.map((item) => ({
      categoryName: item.category?.name || "",
      productNames: (item.products || [])
        .map((product) => product?.name)
        .filter(Boolean),
    }));
  }

  return [
    {
      categoryName: quote.project?.category?.name || "",
      productNames: quote.project?.product?.name
        ? [quote.project.product.name]
        : [],
    },
  ];
}

function getQuotePresentations(quote) {
  if (quote.project?.presentations?.length) {
    return quote.project.presentations.map((value) =>
      value === "otra" && quote.project.presentationOther
        ? `Otra: ${quote.project.presentationOther}`
        : getPresentationLabel(value)
    );
  }
  return quote.project?.presentation ? [quote.project.presentation] : [];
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
      "categorias",
      "productos",
      "presentaciones",
      "origen_formula",
      "cantidad",
      "estado",
      "responsable",
    ];

    const rows = quotes.map((quote) => {
      const requestedItems = getQuoteRequestedItems(quote);
      return [
        quote.createdAt ? new Date(quote.createdAt).toISOString() : "",
        quote.contact?.company || "",
        quote.contact?.name || "",
        quote.contact?.email || "",
        quote.contact?.phone || "",
        requestedItems.map((item) => item.categoryName).join(" | "),
        requestedItems
          .map(
            (item) =>
              `${item.categoryName}: ${
                item.productNames.length
                  ? item.productNames.join(", ")
                  : "Sin producto específico"
              }`
          )
          .join(" | "),
        getQuotePresentations(quote).join(" | "),
        FORMULA_LABELS[quote.project?.formulaSource] ||
          quote.project?.formulaSource ||
          "",
        quote.project?.estimatedQty || "",
        quote.status || "",
        quote.assignedTo?.name || "",
      ];
    });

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
