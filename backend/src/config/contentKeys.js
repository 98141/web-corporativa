/**
 * Lista blanca de claves SiteContent (D-012 / Sprint 4).
 * Galería Nosotros: claves image individuales nosotros.galeria.1 … .8
 * (no hay type "gallery"; cada slot es una imagen administrable).
 */
const CONTENT_KEYS = {
  // Home
  "home.hero.title": { type: "text" },
  "home.hero.subtitle": { type: "text" },
  "home.hero.image": { type: "image" },
  "home.hero.ctaText": { type: "text" },
  "home.benefits.title": { type: "text" },
  "home.benefits.1.title": { type: "text" },
  "home.benefits.1.text": { type: "text" },
  "home.benefits.2.title": { type: "text" },
  "home.benefits.2.text": { type: "text" },
  "home.benefits.3.title": { type: "text" },
  "home.benefits.3.text": { type: "text" },
  "home.benefits.4.title": { type: "text" },
  "home.benefits.4.text": { type: "text" },
  "home.infra.title": { type: "text" },
  "home.infra.text": { type: "text" },
  "home.infra.image": { type: "image" },
  "home.cta.title": { type: "text" },
  "home.cta.text": { type: "text" },

  // Nosotros
  "nosotros.intro": { type: "richtext" },
  "nosotros.historia": { type: "richtext" },
  "nosotros.mision": { type: "richtext" },
  "nosotros.vision": { type: "richtext" },
  "nosotros.valores": { type: "richtext" },
  "nosotros.infraestructura": { type: "richtext" },
  "nosotros.calidad": { type: "richtext" },
  "nosotros.galeria.1": { type: "image" },
  "nosotros.galeria.2": { type: "image" },
  "nosotros.galeria.3": { type: "image" },
  "nosotros.galeria.4": { type: "image" },
  "nosotros.galeria.5": { type: "image" },
  "nosotros.galeria.6": { type: "image" },
  "nosotros.galeria.7": { type: "image" },
  "nosotros.galeria.8": { type: "image" },

  // Footer / proceso
  "footer.tagline": { type: "text" },
  "proceso.intro": { type: "text" },

  // Legales (plantilla colombiana — revisar con el cliente)
  "legal.privacidad": { type: "richtext" },
  "legal.terminos": { type: "richtext" },
};

const ALLOWED_KEYS = Object.keys(CONTENT_KEYS);

function isAllowedContentKey(key) {
  return Boolean(CONTENT_KEYS[key]);
}

function getContentKeyMeta(key) {
  return CONTENT_KEYS[key] || null;
}

module.exports = {
  CONTENT_KEYS,
  ALLOWED_KEYS,
  isAllowedContentKey,
  getContentKeyMeta,
};
