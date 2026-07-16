const mongoose = require("mongoose");
const { ensureUniqueSlug } = require("../utils/slugify");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "El slug es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    benefits: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
    deleted: {
      type: Boolean,
      default: false,
    },
    seo: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

serviceSchema.pre("validate", async function generateSlug() {
  if (!this.slug && this.name) {
    this.slug = await ensureUniqueSlug(
      this.constructor,
      this.name,
      this._id
    );
  }
});

const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;
