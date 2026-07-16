const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    company: {
      type: String,
      default: "",
      trim: true,
    },
    text: {
      type: String,
      required: [true, "El testimonio es obligatorio"],
      trim: true,
    },
    logo: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

testimonialSchema.index({ published: 1, order: 1 });

const Testimonial = mongoose.model("Testimonial", testimonialSchema);

module.exports = Testimonial;
