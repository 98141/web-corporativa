const mongoose = require("mongoose");

const STATUS_VALUES = [
  "nueva",
  "contactada",
  "en_analisis",
  "cotizacion_enviada",
  "en_negociacion",
  "aprobada",
  "rechazada",
  "cerrada",
];

const FORMULA_SOURCES = ["propia", "estandar_naisad"];

const attachmentSchema = new mongoose.Schema(
  {
    filename: String,
    path: String,
    mimetype: String,
    size: Number,
  },
  { _id: false }
);

const projectItemSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "La categoría del ítem es obligatoria"],
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  { _id: false }
);

const quoteRequestSchema = new mongoose.Schema(
  {
    contact: {
      name: { type: String, required: [true, "El nombre es obligatorio"], trim: true },
      company: { type: String, required: [true, "La empresa es obligatoria"], trim: true },
      email: { type: String, required: [true, "El correo es obligatorio"], trim: true, lowercase: true },
      phone: { type: String, required: [true, "El teléfono es obligatorio"], trim: true },
      city: { type: String, trim: true },
      country: { type: String, trim: true, default: "Colombia" },
    },
    project: {
      category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      formulaSource: {
        type: String,
        enum: {
          values: FORMULA_SOURCES,
          message: "El origen de la fórmula no es válido",
        },
        required: [true, "El origen de la fórmula es obligatorio"],
      },
      estimatedQty: { type: String, trim: true },
      presentation: { type: String, trim: true },
      items: {
        type: [projectItemSchema],
        default: undefined,
      },
      presentations: {
        type: [String],
        default: undefined,
      },
      presentationOther: {
        type: String,
        trim: true,
        maxlength: [100, "La otra presentación no puede superar 100 caracteres"],
      },
      packagingType: { type: String, trim: true },
      hasBrandDesign: { type: Boolean },
      launchDate: { type: Date },
      description: {
        type: String,
        required: [true, "La descripción es obligatoria"],
        trim: true,
        maxlength: [2000, "La descripción no puede superar 2000 caracteres"],
      },
      attachments: [attachmentSchema],
    },
    consent: {
      dataProcessing: {
        type: Boolean,
        required: [true, "Debes aceptar la política de tratamiento de datos"],
      },
      privacyPolicy: {
        type: Boolean,
        required: [true, "Debes aceptar la política de privacidad"],
      },
    },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: "nueva",
    },
    internalNotes: [
      {
        text: String,
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        date: Date,
      },
    ],
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    history: [
      {
        status: String,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        date: Date,
        comment: {
          type: String,
          trim: true,
          maxlength: [500, "El comentario no puede superar 500 caracteres"],
        },
      },
    ],
  },
  { timestamps: true }
);

quoteRequestSchema.index({ status: 1, createdAt: -1 });
quoteRequestSchema.index({ createdAt: -1 });
quoteRequestSchema.index({ assignedTo: 1, createdAt: -1 });
quoteRequestSchema.index({ assignedTo: 1, status: 1, createdAt: -1 });
quoteRequestSchema.index({ "project.items.category": 1, createdAt: -1 });
quoteRequestSchema.index({ "contact.name": "text", "contact.company": "text" });

quoteRequestSchema.statics.STATUS_VALUES = STATUS_VALUES;
quoteRequestSchema.statics.FORMULA_SOURCES = FORMULA_SOURCES;

const QuoteRequest = mongoose.model("QuoteRequest", quoteRequestSchema);

module.exports = QuoteRequest;
