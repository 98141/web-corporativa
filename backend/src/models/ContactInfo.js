const mongoose = require("mongoose");

const contactInfoSchema = new mongoose.Schema(
  {
    phone: { type: String, default: "", trim: true },
    whatsapp: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    address: { type: String, default: "", trim: true },
    hours: { type: String, default: "", trim: true },
    socialLinks: {
      facebook: { type: String, default: "", trim: true },
      instagram: { type: String, default: "", trim: true },
      linkedin: { type: String, default: "", trim: true },
      tiktok: { type: String, default: "", trim: true },
    },
    mapCoords: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
  },
  { timestamps: true }
);

contactInfoSchema.statics.getSingleton = async function getSingleton() {
  return this.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
      sort: { createdAt: 1 },
    }
  );
};

const ContactInfo = mongoose.model("ContactInfo", contactInfoSchema);

module.exports = ContactInfo;
