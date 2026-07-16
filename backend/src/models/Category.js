const mongoose = require("mongoose");
const { ensureUniqueSlug } = require("../utils/slugify");

const categorySchema = new mongoose.Schema(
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
    image: {
      type: String,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    seo: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

categorySchema.pre("validate", async function generateSlug() {
  if (!this.slug && this.name) {
    this.slug = await ensureUniqueSlug(
      this.constructor,
      this.name,
      this._id
    );
  }
});

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
