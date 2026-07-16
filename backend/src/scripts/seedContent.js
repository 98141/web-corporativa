require("dotenv").config();

const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const { CONTENT_KEYS } = require("../config/contentKeys");
const SiteContent = require("../models/SiteContent");
const ProcessStep = require("../models/ProcessStep");
const FAQ = require("../models/FAQ");
const ContactInfo = require("../models/ContactInfo");

const SITE_SEED = [
  {
    key: "home.hero.title",
    value: "Fabricamos los productos de tu marca",
  },
  {
    key: "home.hero.subtitle",
    value:
      "Maquila industrial de aseo del hogar, cuidado de la ropa y cuidado personal, con procesos estandarizados y trazabilidad.",
  },
  {
    key: "home.hero.image",
    value: "",
    image: "",
  },
  {
    key: "home.hero.ctaText",
    value: "Solicitar cotización",
  },
  {
    key: "home.benefits.title",
    value: "Por qué elegir Industrias Naisad",
  },
  {
    key: "home.benefits.1.title",
    value: "Capacidad industrial",
  },
  {
    key: "home.benefits.1.text",
    value:
      "Planta preparada para volúmenes escalables y entregas consistentes.",
  },
  {
    key: "home.benefits.2.title",
    value: "Calidad y trazabilidad",
  },
  {
    key: "home.benefits.2.text",
    value:
      "Controles de proceso y seguimiento de lote para respaldar tu marca.",
  },
  {
    key: "home.benefits.3.title",
    value: "Marca privada",
  },
  {
    key: "home.benefits.3.text",
    value:
      "Producimos bajo tu identidad: fórmula propia o estándar Naisad.",
  },
  {
    key: "home.benefits.4.title",
    value: "Sostenibilidad",
  },
  {
    key: "home.benefits.4.text",
    value:
      "Opciones de presentación y empaque alineadas a criterios responsables.",
  },
  {
    key: "home.infra.title",
    value: "Infraestructura lista para tu línea",
  },
  {
    key: "home.infra.text",
    value:
      "Equipos, personal especializado y procesos definidos para acompañarte desde la definición del producto hasta el envasado y etiquetado.",
  },
  {
    key: "home.infra.image",
    value: "",
    image: "",
  },
  {
    key: "home.cta.title",
    value: "¿Listo para fabricar con tu marca?",
  },
  {
    key: "home.cta.text",
    value:
      "Cuéntanos tu proyecto y un asesor comercial te orientará en el siguiente paso.",
  },
  {
    key: "nosotros.intro",
    value:
      "<p>En Industrias Naisad fabricamos productos de aseo y cuidado para marcas privadas, con foco en calidad, capacidad y acompañamiento comercial.</p>",
  },
  {
    key: "nosotros.historia",
    value:
      "<p>Nacimos para acompañar a marcas que necesitan un aliado de maquila confiable: desde la idea del producto hasta la entrega etiquetada.</p>",
  },
  {
    key: "nosotros.mision",
    value:
      "<p>Fabricar con excelencia operativa productos que fortalezcan la propuesta de valor de nuestros clientes.</p>",
  },
  {
    key: "nosotros.vision",
    value:
      "<p>Ser el referente de maquila en aseo del hogar, cuidado de la ropa y cuidado personal en Colombia.</p>",
  },
  {
    key: "nosotros.valores",
    value:
      "<ul><li>Calidad</li><li>Confianza</li><li>Trazabilidad</li><li>Compromiso comercial</li><li>Mejora continua</li></ul>",
  },
  {
    key: "nosotros.infraestructura",
    value:
      "<p>Contamos con infraestructura de producción, áreas de envasado y controles orientados a la consistencia de cada lote.</p>",
  },
  {
    key: "nosotros.calidad",
    value:
      "<p>Nuestros procesos incluyen verificación de insumos, controles en proceso y revisión final antes del despacho.</p>",
  },
  {
    key: "footer.tagline",
    value: "Maquila industrial para marcas privadas.",
  },
  {
    key: "proceso.intro",
    value:
      "Así acompañamos tu proyecto de maquila, desde la idea hasta la entrega.",
  },
  {
    key: "legal.privacidad",
    value: `<p><strong>[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]</strong></p>
<h2>Política de tratamiento de datos personales</h2>
<p>Industrias Naisad S.A.S. (en adelante «Naisad»), en cumplimiento de la Ley 1581 de 2012, el Decreto 1377 de 2013 y demás normas concordantes sobre protección de datos personales en Colombia, informa a los titulares sobre el tratamiento de su información.</p>
<h3>1. Responsable del tratamiento</h3>
<p>Industrias Naisad — correo de contacto: contacto@naisad.com — Bogotá, Colombia.</p>
<h3>2. Finalidad del tratamiento</h3>
<p>Los datos recolectados a través del sitio web y formularios (nombre, empresa, correo, teléfono, ciudad, descripción del proyecto y adjuntos) se utilizan para: responder solicitudes de cotización, gestionar la relación comercial, enviar comunicaciones relacionadas con el servicio y cumplir obligaciones legales.</p>
<h3>3. Derechos del titular</h3>
<p>Usted puede conocer, actualizar, rectificar y suprimir sus datos, así como revocar la autorización y presentar quejas ante la Superintendencia de Industria y Comercio (SIC), conforme a la normativa vigente.</p>
<h3>4. Medidas de seguridad</h3>
<p>Naisad adopta medidas técnicas y administrativas razonables para proteger la información contra acceso no autorizado, pérdida o alteración.</p>
<h3>5. Vigencia</h3>
<p>Los datos se conservarán mientras sea necesario para las finalidades descritas o mientras exista una obligación legal.</p>
<p>Para ejercer sus derechos, escriba a contacto@naisad.com indicando su solicitud y datos de contacto.</p>`,
  },
  {
    key: "legal.terminos",
    value: `<p><strong>[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]</strong></p>
<h2>Términos y condiciones de uso del sitio web</h2>
<p>El acceso y uso de este sitio implica la aceptación de los presentes términos. Si no está de acuerdo, le recomendamos no utilizar el sitio.</p>
<h3>1. Objeto</h3>
<p>Este sitio tiene fines informativos y comerciales para presentar los servicios de maquila de Industrias Naisad. No constituye un ecommerce ni implica la venta directa de productos con precio publicado.</p>
<h3>2. Cotizaciones</h3>
<p>Las solicitudes enviadas por el formulario de contacto no generan obligación contractual hasta que Naisad emita una propuesta formal aceptada por el cliente.</p>
<h3>3. Propiedad intelectual</h3>
<p>Los contenidos, marcas, textos e imágenes del sitio son propiedad de Naisad o de sus licenciantes. Queda prohibida su reproducción sin autorización.</p>
<h3>4. Enlaces externos</h3>
<p>El sitio puede incluir enlaces a terceros. Naisad no se responsabiliza por el contenido o políticas de sitios externos.</p>
<h3>5. Limitación de responsabilidad</h3>
<p>Naisad procura mantener la información actualizada, pero no garantiza que esté libre de errores. El uso del sitio es bajo responsabilidad del visitante.</p>
<h3>6. Legislación aplicable</h3>
<p>Estos términos se rigen por las leyes de la República de Colombia. Cualquier controversia se someterá a los tribunales competentes de Bogotá.</p>`,
  },
];

for (let i = 1; i <= 8; i += 1) {
  SITE_SEED.push({
    key: `nosotros.galeria.${i}`,
    value: "",
    image: "",
  });
}

const PROCESS_STEPS = [
  {
    title: "Idea del cliente",
    description:
      "Recibimos tu necesidad de producto, categoría y objetivos de marca.",
    order: 0,
  },
  {
    title: "Análisis del requerimiento",
    description:
      "Revisamos viabilidad técnica, presentaciones y condiciones comerciales.",
    order: 1,
  },
  {
    title: "Definición de fórmula",
    description:
      "Trabajamos con tu fórmula propia o una fórmula estándar Naisad.",
    order: 2,
  },
  {
    title: "Presentación y empaque",
    description:
      "Definimos formato, envase, etiquetado y elementos de marca.",
    order: 3,
  },
  {
    title: "Cotización",
    description:
      "Entregamos una propuesta comercial clara según volumen y especificaciones.",
    order: 4,
  },
  {
    title: "Aprobación de muestras",
    description:
      "Validas muestras antes de iniciar la producción a escala.",
    order: 5,
  },
  {
    title: "Fabricación",
    description:
      "Producimos con procesos estandarizados y control de calidad.",
    order: 6,
  },
  {
    title: "Envasado, etiquetado y entrega",
    description:
      "Cerramos el ciclo con envasado, identificación de tu marca y despacho.",
    order: 7,
  },
];

const FAQS = [
  {
    question: "¿Cuál es la cantidad mínima para fabricar?",
    answer:
      "Depende del producto y la presentación. Al solicitar cotización te indicamos el volumen mínimo viable para tu proyecto.",
    order: 0,
  },
  {
    question: "¿Cuánto tarda el proceso de maquila?",
    answer:
      "Los tiempos varían según complejidad, muestras y capacidad de planta. Tras el análisis del requerimiento te compartimos un cronograma estimado.",
    order: 1,
  },
  {
    question: "¿Puedo usar mi propia fórmula?",
    answer:
      "Sí. Puedes aportar tu fórmula propia o seleccionar una fórmula estándar de Naisad. No desarrollamos fórmulas personalizadas nuevas desde el sitio web.",
    order: 2,
  },
  {
    question: "¿Fabrican con mi marca?",
    answer:
      "Sí. Trabajamos bajo marca privada: envasamos y etiquetamos con tu identidad comercial.",
    order: 3,
  },
  {
    question: "¿Qué necesito para empezar?",
    answer:
      "Una idea clara de categoría/producto, origen de fórmula (propia o estándar), presentación deseada y datos de contacto. Completa el formulario en Contacto para iniciar.",
    order: 4,
  },
];

async function upsertSiteContent() {
  for (const item of SITE_SEED) {
    const meta = CONTENT_KEYS[item.key];
    if (!meta) {
      console.warn(`Clave fuera de whitelist omitida: ${item.key}`);
      continue;
    }

    await SiteContent.findOneAndUpdate(
      { key: item.key },
      {
        $set: {
          type: meta.type,
          value: item.value ?? "",
          image: item.image ?? "",
        },
        $setOnInsert: { key: item.key },
      },
      { upsert: true, returnDocument: "after" }
    );
    console.log(`Contenido: ${item.key}`);
  }
}

async function upsertProcessSteps() {
  for (const step of PROCESS_STEPS) {
    const existing = await ProcessStep.findOne({ title: step.title });
    if (existing) {
      existing.description = step.description;
      existing.order = step.order;
      existing.active = true;
      await existing.save();
      console.log(`Etapa actualizada: ${step.title}`);
    } else {
      await ProcessStep.create({ ...step, active: true });
      console.log(`Etapa creada: ${step.title}`);
    }
  }
}

async function upsertFaqs() {
  for (const faq of FAQS) {
    const existing = await FAQ.findOne({ question: faq.question });
    if (existing) {
      existing.answer = faq.answer;
      existing.order = faq.order;
      existing.published = true;
      await existing.save();
      console.log(`FAQ actualizada: ${faq.question.slice(0, 40)}…`);
    } else {
      await FAQ.create({ ...faq, published: true });
      console.log(`FAQ creada: ${faq.question.slice(0, 40)}…`);
    }
  }
}

async function upsertContactInfo() {
  const info = await ContactInfo.getSingleton();
  info.phone = info.phone || "+57 300 123 4567";
  info.whatsapp = info.whatsapp || "573001234567";
  info.email = info.email || "contacto@naisad.com";
  info.address = info.address || "Bogotá, Colombia";
  info.hours = info.hours || "Lunes a viernes, 8:00 a. m. – 5:00 p. m.";
  info.socialLinks = {
    facebook: info.socialLinks?.facebook || "",
    instagram: info.socialLinks?.instagram || "",
    linkedin: info.socialLinks?.linkedin || "",
    tiktok: info.socialLinks?.tiktok || "",
  };
  info.mapCoords = {
    lat: info.mapCoords?.lat ?? 4.710989,
    lng: info.mapCoords?.lng ?? -74.072092,
  };
  await info.save();
  console.log("ContactInfo listo");
}

async function seedContent() {
  await connectDatabase(process.env.MONGODB_URI);
  await upsertSiteContent();
  await upsertProcessSteps();
  await upsertFaqs();
  await upsertContactInfo();
  console.log("Seed de contenido finalizado.");
}

seedContent()
  .catch((error) => {
    console.error("Error en seed:content:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
