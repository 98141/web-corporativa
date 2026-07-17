const mongoose = require("mongoose");
const { sanitizeHtml } = require("../utils/sanitizeHtml");

const ABOUT_SECTION_STYLES = ["imagen", "tarjeta", "texto"];

const aboutSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
      maxlength: [160, "El título no puede superar 160 caracteres"],
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: [200, "El subtítulo no puede superar 200 caracteres"],
    },
    content: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    style: {
      type: String,
      enum: {
        values: ABOUT_SECTION_STYLES,
        message: "El estilo debe ser imagen, tarjeta o texto",
      },
      default() {
        return this.image ? "imagen" : "texto";
      },
    },
    order: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    deleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  { timestamps: true }
);

aboutSectionSchema.pre("validate", function normalizeAboutSection() {
  if (this.isModified("content")) {
    this.content = sanitizeHtml(this.content);
  }
  if (this.image) {
    this.style = "imagen";
  } else if (this.style === "imagen") {
    this.style = "texto";
  }
});

aboutSectionSchema.index({ deleted: 1, active: 1, order: 1, createdAt: 1 });

aboutSectionSchema.statics.STYLES = ABOUT_SECTION_STYLES;

module.exports = mongoose.model("AboutSection", aboutSectionSchema);
