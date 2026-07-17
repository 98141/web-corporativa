04 — Modelo de Datos (MongoDB / Mongoose)

Sitio Web Corporativo — Industrias Naisad


Fuente de verdad del modelo de datos. Se actualiza al cierre de cada sprint marcando el estado de cada colección: 🔜 planeada · 🔧 en construcción · ✅ implementada.
Convenciones: campos en inglés, timestamps: true en todas las colecciones, borrado lógico con active/published (nunca borrar solicitudes).




User — ✅ (Sprint 1)

js{
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },            // bcrypt, nunca exponer
  role:         { type: String, enum: ['superadmin', 'admin', 'asesor'], required: true },
  active:       { type: Boolean, default: true },
  lastLogin:    { type: Date },
  avatar:       { type: String, default: '' },                 // URL Cloudinary o fallback local
  passwordChangedAt: { type: Date }                            // invalida JWT anteriores
}

Category — ✅ (Sprint 3; base mínima Sprint 2 — D-016 saldada)

js{
  name:        { type: String, required: true },
  slug:        { type: String, required: true, unique: true },
  description: { type: String },
  image:       { type: String },                              // url/path
  order:       { type: Number, default: 0 },
  active:      { type: Boolean, default: true },
  seo:         { title: String, description: String }
}

Seed inicial: cuidado-del-hogar, cuidado-de-la-ropa, cuidado-personal.

Product — ✅ (Sprint 3; base mínima Sprint 2 — D-016 saldada)

js{
  name:                 { type: String, required: true },
  slug:                 { type: String, required: true, unique: true },
  category:             { type: ObjectId, ref: 'Category', required: true },
  shortDesc:            { type: String, maxlength: 200 },
  fullDesc:             { type: String },
  images:               [String],                             // la [0] es la principal
  benefits:             [String],
  applications:         [String],
  presentations:        [String],                             // ej: "500 ml", "1 L", "galón"
  customizationOptions: [String],
  tags:                 [String],                             // ej: "vegano", "biodegradable"
  featured:             { type: Boolean, default: false },
  published:            { type: Boolean, default: false },
  deleted:              { type: Boolean, default: false },    // borrado lógico (Sprint 3)
  order:                { type: Number, default: 0 },
  seo:                  { title: String, description: String }
}

Sin precio, sin stock (D-001). DELETE físico prohibido si hay solicitudes; siempre borrado lógico.

Service — ✅ (Sprint 3)

js{
  name:        { type: String, required: true },
  slug:        { type: String, required: true, unique: true },
  description: { type: String },
  benefits:    [String],
  images:      [String],
  order:       { type: Number, default: 0 },
  published:   { type: Boolean, default: true },
  deleted:     { type: Boolean, default: false },             // borrado lógico
  seo:         { title: String, description: String }
}

Seed: maquila, marca-privada, envasado-y-etiquetado, personalizacion-de-producto, asesoria-de-producto-y-empaque.

QuoteRequest — ✅ (Sprint 2) — ⭐ colección central del negocio

js{
  contact: {
    name:    { type: String, required: true },
    company: { type: String, required: true },
    email:   { type: String, required: true },
    phone:   { type: String, required: true },
    city:    { type: String },
    country: { type: String, default: 'Colombia' }
  },
  project: {
    items: [{
      category: { type: ObjectId, ref: 'Category', required: true },
      products: [{ type: ObjectId, ref: 'Product' }]
    }],                                                        // solicitudes nuevas (D-030)
    presentations: [String],                                  // valores de config/presentations
    presentationOther: { type: String, maxlength: 100 },
    category:      { type: ObjectId, ref: 'Category' },        // legado: no borrar
    product:       { type: ObjectId, ref: 'Product' },         // legado: no borrar
    formulaSource: { type: String, enum: ['propia', 'estandar_naisad'], required: true }, // D-003
    estimatedQty:  { type: String },
    presentation:  { type: String },                           // legado: no borrar
    packagingType: { type: String },
    hasBrandDesign:{ type: Boolean },
    launchDate:    { type: Date },
    description:   { type: String, required: true },
    attachments:   [{ filename: String, path: String, mimetype: String, size: Number }]
  },
  consent: {
    dataProcessing: { type: Boolean, required: true },        // debe ser true
    privacyPolicy:  { type: Boolean, required: true }         // debe ser true
  },
  status: {
    type: String,
    enum: ['nueva','contactada','en_analisis','cotizacion_enviada',
           'en_negociacion','aprobada','rechazada','cerrada'],
    default: 'nueva'
  },
  internalNotes: [{ text: String, author: { type: ObjectId, ref: 'User' }, date: Date }],
  assignedTo:    { type: ObjectId, ref: 'User' },
  history:       [{ status: String, changedBy: { type: ObjectId, ref: 'User' }, date: Date, comment: String }]
}

Compatibilidad D-030: no se migran registros históricos. Si `project.items`
no existe, panel/correo/CSV leen `category` y `product`; si
`project.presentations` no existe, leen `presentation`.

Las solicitudes nunca se eliminan (historial comercial).
Estados terminales: `aprobada` = venta concretada; `rechazada` = propuesta
rechazada; `cerrada` = oportunidad cancelada o cerrada sin venta.

ProcessStep — ✅ (Sprint 4)

js{
  title:       { type: String, required: true },
  description: { type: String },
  icon:        { type: String },                              // nombre de icono o url
  image:       { type: String },
  order:       { type: Number, default: 0 },
  active:      { type: Boolean, default: true }
}

Seed (8 etapas): idea del cliente → análisis del requerimiento → definición de fórmula (propia o estándar) → presentación y empaque → cotización → aprobación de muestras → fabricación → envasado, etiquetado y entrega.

SiteContent — ✅ (Sprint 4)

js{
  key:   { type: String, required: true, unique: true },      // ej: "home.hero.title"
  type:  { type: String, enum: ['text','richtext','image','link'], default: 'text' },
  value: { type: String },
  image: { type: String }
}

Claves por página con prefijo: home.*, nosotros.*, proceso.*, footer.*, legal.*.
Lista blanca: `backend/src/config/contentKeys.js`.
Galería Nosotros: `nosotros.galeria.1` … `nosotros.galeria.8` (type image por slot).
Legales: `legal.privacidad`, `legal.terminos` (richtext; plantilla Ley 1581 — revisar con cliente). Admin: `/admin/legales`.

Los valores `type: richtext` se sanitizan en servidor con lista blanca estricta
`p, br, strong, em, ul, ol, li`, sin atributos (D-029).

AboutSection — ✅ (D-028)

js{
  title:    { type: String, required: true, maxlength: 160 },
  subtitle: { type: String, maxlength: 200 },
  content:  { type: String },                                  // HTML sanitizado
  image:    { type: String },
  style:    { type: String, enum: ['imagen','tarjeta','texto'] },
  order:    { type: Number, default: 0 },
  active:   { type: Boolean, default: true },
  deleted:  { type: Boolean, default: false },                 // borrado lógico
  timestamps: true
}

`style` es automático: con `image` se fuerza `imagen`; sin imagen, `imagen`
se normaliza a `texto`, mientras `tarjeta` puede elegirse manualmente. La
página `/nosotros` usa esta colección; las claves históricas
`nosotros.intro` … `nosotros.calidad` no se borran, pero dejan de renderizarse.
La galería conserva `nosotros.galeria.1` … `nosotros.galeria.8`.

FAQ — ✅ (Sprint 4)

js{
  question:  { type: String, required: true },
  answer:    { type: String, required: true },
  order:     { type: Number, default: 0 },
  published: { type: Boolean, default: true }
}

Testimonial — ✅ (Sprint 4)

js{
  name:      { type: String, required: true },
  company:   { type: String },
  text:      { type: String, required: true },
  logo:      { type: String },
  order:     { type: Number, default: 0 },
  published: { type: Boolean, default: false }                // requiere autorización del cliente
}

ContactInfo — ✅ (Sprint 4) — documento único (singleton)

js{
  phone:       { type: String },
  whatsapp:    { type: String },                              // alimenta el botón flotante
  email:       { type: String },
  address:     { type: String },
  hours:       { type: String },
  socialLinks: { facebook: String, instagram: String, linkedin: String, tiktok: String },
  mapCoords:   { lat: Number, lng: Number }
}


Relaciones

Category 1 ──── * Product
Category 1 ──── * QuoteRequest (project.category)
Product  1 ──── * QuoteRequest (project.product, opcional)
User     1 ──── * QuoteRequest (assignedTo, notes.author, history.changedBy)

Índices recomendados

ColecciónÍndiceMotivoUseremail uniqueloginCategory / Product / Serviceslug uniquerutas públicasProduct{ category: 1, published: 1, order: 1 }listado por categoríaQuoteRequest{ status: 1, createdAt: -1 }bandeja del panelQuoteRequestcontact.name, contact.company (text)búsquedaSiteContentkey uniquelectura por clave