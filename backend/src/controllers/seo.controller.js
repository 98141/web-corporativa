const Category = require("../models/Category");
const Product = require("../models/Product");
const Service = require("../models/Service");

const CACHE_TTL_MS = 60 * 60 * 1000;

let sitemapCache = {
  xml: null,
  expiresAt: 0,
};

function getPublicBaseUrl() {
  return String(process.env.PUBLIC_URL || process.env.CLIENT_URL || "http://localhost:5173").replace(
    /\/$/,
    ""
  );
}

function formatLastmod(date) {
  if (!date) {
    return new Date().toISOString().slice(0, 10);
  }
  return new Date(date).toISOString().slice(0, 10);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(loc, lastmod, changefreq = "weekly", priority = "0.7") {
  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${escapeXml(lastmod)}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

async function buildSitemapXml() {
  const base = getPublicBaseUrl();
  const now = formatLastmod(new Date());

  const staticRoutes = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/nosotros", priority: "0.8", changefreq: "monthly" },
    { path: "/soluciones", priority: "0.8", changefreq: "weekly" },
    { path: "/productos", priority: "0.9", changefreq: "weekly" },
    { path: "/proceso-de-maquila", priority: "0.8", changefreq: "monthly" },
    { path: "/contacto", priority: "0.9", changefreq: "monthly" },
    { path: "/preguntas-frecuentes", priority: "0.7", changefreq: "monthly" },
    { path: "/testimonios", priority: "0.7", changefreq: "monthly" },
    { path: "/politica-de-privacidad", priority: "0.3", changefreq: "yearly" },
    { path: "/terminos", priority: "0.3", changefreq: "yearly" },
  ];

  const entries = staticRoutes.map((route) =>
    urlEntry(`${base}${route.path}`, now, route.changefreq, route.priority)
  );

  const [categories, products, services] = await Promise.all([
    Category.find({ active: true })
      .select("slug updatedAt")
      .lean(),
    Product.find({ published: true, deleted: { $ne: true } })
      .select("slug updatedAt")
      .lean(),
    Service.find({ published: true, deleted: { $ne: true } })
      .select("slug updatedAt")
      .lean(),
  ]);

  categories.forEach((category) => {
    if (!category.slug) return;
    entries.push(
      urlEntry(
        `${base}/productos/${category.slug}`,
        formatLastmod(category.updatedAt),
        "weekly",
        "0.8"
      )
    );
  });

  products.forEach((product) => {
    if (!product.slug) return;
    entries.push(
      urlEntry(
        `${base}/producto/${product.slug}`,
        formatLastmod(product.updatedAt),
        "weekly",
        "0.8"
      )
    );
  });

  services.forEach((service) => {
    if (!service.slug) return;
    entries.push(
      urlEntry(
        `${base}/soluciones/${service.slug}`,
        formatLastmod(service.updatedAt),
        "weekly",
        "0.7"
      )
    );
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

async function getSitemap(req, res, next) {
  try {
    const now = Date.now();
    if (sitemapCache.xml && sitemapCache.expiresAt > now) {
      res.set("Content-Type", "application/xml; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600");
      res.set("X-Sitemap-Cache", "HIT");
      return res.status(200).send(sitemapCache.xml);
    }

    const xml = await buildSitemapXml();
    sitemapCache = {
      xml,
      expiresAt: now + CACHE_TTL_MS,
    };

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.set("X-Sitemap-Cache", "MISS");
    return res.status(200).send(xml);
  } catch (error) {
    return next(error);
  }
}

function getRobots(req, res) {
  const base = getPublicBaseUrl();
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`;

  res.set("Content-Type", "text/plain; charset=utf-8");
  res.set("Cache-Control", "public, max-age=3600");
  return res.status(200).send(body);
}

/** Invalida la caché (útil tras seeds o en tests). */
function clearSitemapCache() {
  sitemapCache = { xml: null, expiresAt: 0 };
}

module.exports = {
  getSitemap,
  getRobots,
  clearSitemapCache,
  getPublicBaseUrl,
};
