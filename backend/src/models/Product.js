const mongoose = require("mongoose");
const { ensureUniqueSlug } = require("../utils/slugify");

const productSchema = new mongoose.Schema(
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
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "La categoría es obligatoria"],
    },
    shortDesc: {
      type: String,
      maxlength: [200, "La descripción corta no puede superar 200 caracteres"],
      trim: true,
    },
    fullDesc: {
      type: String,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    applications: {
      type: [String],
      default: [],
    },
    presentations: {
      type: [String],
      default: [],
    },
    customizationOptions: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: false,
    },
    deleted: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    seo: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, published: 1, order: 1 });
productSchema.index({ published: 1, deleted: 1, category: 1, order: 1 });
productSchema.index({ published: 1, deleted: 1, featured: 1, order: 1 });
productSchema.index({ slug: 1, published: 1, deleted: 1 });

productSchema.pre("validate", async function generateSlug() {
  if (!this.slug && this.name) {
    this.slug = await ensureUniqueSlug(
      this.constructor,
      this.name,
      this._id
    );
  }
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
