const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "La pregunta es obligatoria"],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, "La respuesta es obligatoria"],
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

faqSchema.index({ published: 1, order: 1 });

const FAQ = mongoose.model("FAQ", faqSchema);

module.exports = FAQ;
