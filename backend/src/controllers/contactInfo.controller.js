const ContactInfo = require("../models/ContactInfo");
const { success } = require("../utils/apiResponse");
const { sanitizeString } = require("../utils/sanitize");

async function getContactInfo(req, res, next) {
  try {
    const info = await ContactInfo.getSingleton();
    return success(res, info, "Información de contacto obtenida correctamente");
  } catch (error) {
    return next(error);
  }
}

async function updateContactInfo(req, res, next) {
  try {
    const info = await ContactInfo.getSingleton();

    if (req.body.phone !== undefined) {
      info.phone = sanitizeString(req.body.phone || "");
    }
    if (req.body.whatsapp !== undefined) {
      info.whatsapp = sanitizeString(req.body.whatsapp || "");
    }
    if (req.body.email !== undefined) {
      info.email = sanitizeString(String(req.body.email || "").toLowerCase());
    }
    if (req.body.address !== undefined) {
      info.address = sanitizeString(req.body.address || "");
    }
    if (req.body.hours !== undefined) {
      info.hours = sanitizeString(req.body.hours || "");
    }

    if (req.body.socialLinks && typeof req.body.socialLinks === "object") {
      const links = req.body.socialLinks;
      info.socialLinks = {
        facebook: sanitizeString(links.facebook || ""),
        instagram: sanitizeString(links.instagram || ""),
        linkedin: sanitizeString(links.linkedin || ""),
        tiktok: sanitizeString(links.tiktok || ""),
      };
    }

    if (req.body.mapCoords && typeof req.body.mapCoords === "object") {
      const lat =
        req.body.mapCoords.lat === null || req.body.mapCoords.lat === ""
          ? null
          : Number(req.body.mapCoords.lat);
      const lng =
        req.body.mapCoords.lng === null || req.body.mapCoords.lng === ""
          ? null
          : Number(req.body.mapCoords.lng);

      info.mapCoords = {
        lat: Number.isFinite(lat) ? lat : null,
        lng: Number.isFinite(lng) ? lng : null,
      };
    }

    await info.save();
    return success(res, info, "Información de contacto actualizada correctamente");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getContactInfo,
  updateContactInfo,
};
