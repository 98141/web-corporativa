import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiOrigin = "http://localhost:5000";

/**
 * CSP alineada con helmet del API: self, Google Fonts, Maps iframe, uploads (API).
 * - Cabecera en `vite preview` (prueba local).
 * - Meta en HTML solo en `build` (no en `dev`, para no romper HMR).
 * Si VITE_API_URL es absoluta (dev/preview), se añade ese origen a img/connect.
 */
function buildCsp() {
  const apiUrl = process.env.VITE_API_URL || `${apiOrigin}/api`;
  const extraOrigins = [];
  try {
    if (/^https?:\/\//i.test(apiUrl)) {
      extraOrigins.push(new URL(apiUrl).origin);
    }
  } catch {
    extraOrigins.push(apiOrigin);
  }

  const extra = extraOrigins.length ? ` ${extraOrigins.join(" ")}` : "";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src 'self' data: blob: https://res.cloudinary.com${extra}`,
    "frame-src https://maps.google.com https://www.google.com",
    `connect-src 'self'${extra}`,
    "form-action 'self'",
  ].join("; ");
}

const contentSecurityPolicy = buildCsp();

const cspMetaTag = `    <meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}" />\n`;

function cspPlugin() {
  return {
    name: "naisad-csp",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        // Solo en build/preview transform (ctx.server existe en dev)
        if (ctx.server) {
          return html;
        }
        if (html.includes("Content-Security-Policy")) {
          return html;
        }
        return html.replace("<head>", `<head>\n${cspMetaTag}`);
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader("Content-Security-Policy", contentSecurityPolicy);
        next();
      });
    },
  };
}

const proxy = {
  "/sitemap.xml": apiOrigin,
  "/robots.txt": apiOrigin,
  "/api": apiOrigin,
  "/uploads": apiOrigin,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspPlugin()],
  server: {
    proxy,
  },
  preview: {
    proxy,
  },
});
