const mongoose = require("mongoose");
const { sanitizeHtml } = require("../utils/sanitizeHtml");

const CONTENT_TYPES = ["text", "richtext", "image", "link"];

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, "La clave es obligatoria"],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: CONTENT_TYPES,
        message: "El tipo debe ser text, richtext, image o link",
      },
      default: "text",
    },
    value: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

siteContentSchema.pre("validate", function sanitizeRichText() {
  if (this.type === "richtext" && this.isModified("value")) {
    this.value = sanitizeHtml(this.value);
  }
});

siteContentSchema.statics.CONTENT_TYPES = CONTENT_TYPES;

const SiteContent = mongoose.model("SiteContent", siteContentSchema);

module.exports = SiteContent;
