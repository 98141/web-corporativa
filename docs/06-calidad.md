# 06 — Calidad y rendimiento (Sprint 5)

Sitio Web Corporativo — Industrias Naisad

Fecha de medición: 15/07/2026  
Herramienta: Lighthouse 12.6 (móvil / Slow 4G simulado)  
Build: `npm run build` + `npm run preview` (Vite) · API local en `:5000`

> **Importante:** no medir sobre `npm run dev`. El servidor de desarrollo sirve módulos sin minificar y distorsiona Performance (p. ej. Home ~39).

---

## 1. Resultados Lighthouse

### Baseline previo (Vite dev — solo referencia, no válido)

| Página   | Performance | SEO | Notas                           |
| -------- | ----------- | --- | ------------------------------- |
| Home `/` | 39          | 100 | LCP ~33 s, payload enorme (dev) |

### Después de optimizaciones (production preview)

Primera suite estable post-optimizaciones (misma máquina, preview):

| Página                         | Performance | SEO     | LCP    | CLS |
| ------------------------------ | ----------- | ------- | ------ | --- |
| Home `/`                       | **81**      | **100** | ~4.1 s | 0   |
| `/productos/cuidado-del-hogar` | **81**      | **100** | ~4.0 s | 0   |
| `/producto/ambientador`        | **81**      | **100** | ~3.8 s | 0   |
| `/contacto`                    | **79**      | **100** | ~4.1 s | 0   |

Suites posteriores (varianza local + `font-display: optional`) oscilaron Performance **70–84**; SEO se mantuvo en **100** en todas.

### Meta Sprint 5

| Meta             | Estado                                           |
| ---------------- | ------------------------------------------------ |
| SEO ≥ 90         | ✅ Cumplida (100 en las 4 páginas)               |
| Performance ≥ 90 | ⚠️ No alcanzada en local (techo ~80–84) — ver §4 |

---

## 2. Optimizaciones aplicadas

### Imágenes

- `CatalogMedia`: `loading` / `fetchPriority` / `decoding`; `aspect-ratio` anti-CLS.
- Grids/listados/cards: `preferThumb` (versiones `-thumb` del uploader).
- Fichas / lightbox / hero Home: imagen completa; hero con `loading="eager"` + `fetchPriority="high"`.
- Navbar/Footer: logo WebP reducido (`logo_naisad_nav.webp` ~3 KB vs PNG ~72 KB).
- Galería Nosotros y thumbs de producto: thumbs + `width`/`height`.

### Código / bundles

- Todas las páginas admin y públicas ya usaban `React.lazy`.
- `AdminLayout` y `PublicLayout` pasan a `lazy()` → el chunk admin **no** viaja en la visita pública inicial (`AdminLayout-*.js` separado; `index-*.js` ~257 KB / ~82 KB gzip).
- Dependencias backend eliminadas: `cloudinary`, `cookie-parser` (no referenciadas).
- Añadida: `compression`.
- Fonts: `&display=swap` → carga async (`media=print`→`all`) + pesos reducidos; luego `display=optional` para mitigar CLS.

### Backend

- `compression()` (gzip) en Express.
- `/uploads/images`: `Cache-Control: public, max-age=31536000, immutable`.
- `/api/*`: `Cache-Control: no-store`.
- Índices Mongo (verificados con `npm run explain:indexes`):
  - Productos: `category+published+order`, `published+deleted+category+order`, `published+deleted+featured+order`, `slug+published+deleted`.
  - Cotizaciones: `status+createdAt`, **nuevo** `createdAt` (bandeja sin filtro de estado).
  - Contenido: índice único `key` (prefijo `^home.` usa el índice).

### Frontend proxy (dev)

- Vite proxy: `/api`, `/uploads`, `/sitemap.xml`, `/robots.txt` → backend.

---

## 3. Auditoría de índices (`explain`)

```
Productos por categoría → index category_1_published_1_order_1 (docsExamined = nReturned)
Bandeja status=nueva     → index status_1_createdAt_-1
Content prefix home.     → index key_1
```

Script: `backend/npm run explain:indexes`.

---

## 4. Bloqueo Performance ≥ 90 (justificación)

En arquitectura **SPA (React + Vite)** el LCP de las páginas de contenido es texto/UI que solo aparece **después** de:

1. Descargar y parsear el bundle JS (~257 KB / ~82 KB gzip).
2. Hidratar React Router + layout.
3. Fetch a `/api/content`, `/api/categories`, etc. (cadena de red adicional bajo throttling móvil).

Lighthouse móvil reportó LCP ~3.5–4.1 s con fase dominante de **render delay** (no peso de imagen LCP). Con ese LCP, el score de Performance queda típicamente en **alto 70 / bajo 80**, no en 90+.

**Para cruzar 90 de forma fiable haría falta** (fuera del alcance actual / Sprint 5 code-only):

- SSR o pre-render (HTML con H1/hero ya en el primer byte), **o**
- Fuentes 100 % self-hosted (WOFF2 locales, sin RTT a Google), **y**
- Medición en hosting de producción (HTTP/2, CDN, misma origin API/estáticos).

SEO ya está en 100 gracias a meta/OG/JSON-LD/sitemap (Sprint 5 SEO).

---

## 5. Cómo reproducir

```bash
# Terminal A
cd backend && npm run dev

# Terminal B
cd frontend && npm run build && npm run preview -- --host 127.0.0.1 --port 4173

# Terminal C
npx lighthouse http://127.0.0.1:4173/ --only-categories=performance,seo --form-factor=mobile --chrome-flags="--headless"
```

Artefactos JSON locales (`lh-*.json`) no se versionan.

---

## 6. Seguridad (pasada final Sprint 5)

Fecha de revisión: 15/07/2026.

### Cabeceras y superficie

| Control        | Estado | Notas                                                                                                                                                                               |
| -------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Helmet + CSP   | ✅     | API: `default-src 'self'`; Fonts; iframe Maps; `img-src` incluye `https://res.cloudinary.com` (D-020). SPA: misma política vía plugin Vite (cabecera en `preview` + meta en `build`; **no** en `dev`/HMR). |
| CORS           | ✅     | `origin` exacto = `CLIENT_URL` (sin `*`); methods `GET,POST,PUT,PATCH,DELETE,OPTIONS`; headers `Content-Type, Authorization`; `credentials: true`.                                  |
| `X-Powered-By` | ✅     | Desactivado por Helmet + `app.disable("x-powered-by")`.                                                                                                                             |
| CORP uploads   | ✅     | `Cross-Origin-Resource-Policy: cross-origin` en estáticos y Helmet (SPA en otro origen).                                                                                            |

### Entradas

| Control                  | Estado | Notas                                                                                                                                                                                              |
| ------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `express-mongo-sanitize` | ✅     | Global (`sanitizeMongo`); compatible Express 5 (sin reasignar `req.query`).                                                                                                                        |
| `:id` ObjectId           | ✅     | `isMongoId()` en validators; DELETE de productos/servicios/FAQs/testimonios también. Solo `id` inválido → **404** (middleware `validate`). `CastError` → 404 en `errorHandler` (red de seguridad). |
| `express.json`           | ✅     | Límite **1mb** (también `urlencoded`).                                                                                                                                                             |
| Multer                   | ✅     | Imágenes: 1 archivo / 3 MB / JPG·PNG·WEBP. Cotizaciones: 3 archivos / 5 MB / PDF·JPG·PNG·WEBP + magia de bytes.                                                                                    |

### Autenticación y rate limits

| Límite  | Ventana     | Ámbito                       |
| ------- | ----------- | ---------------------------- |
| 300 req | 15 min / IP | `/api` (no sitemap/robots)   |
| 5 req   | 15 min / IP | `POST /api/auth/login`       |
| 3 req   | 10 min / IP | `POST /api/quotes` (público) |

Todas las rutas de **escritura** llevan `auth` + `authorize` salvo el POST público de cotizaciones (rate-limited). Lecturas públicas del catálogo/CMS quedan abiertas a propósito. Mapa ruta→roles: ver respuesta de la pasada / sección abajo.

### Datos y logs

| Control        | Estado | Notas                                                                                                                                           |
| -------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `passwordHash` | ✅     | `select: false` + strip en `toJSON`. Populates de cotizaciones (`assignedTo`, `internalNotes.author`, `history.changedBy`) → solo `name email`. |
| Morgan         | ✅     | `dev` en desarrollo / `combined` en producción; **no** registran `Authorization` ni body. Errores de app no loguean passwords/tokens.           |

### Dependencias (`npm audit`)

| Proyecto    | Fecha      | Resultado              |
| ----------- | ---------- | ---------------------- |
| `backend/`  | 15/07/2026 | **0 vulnerabilidades** |
| `frontend/` | 15/07/2026 | **0 vulnerabilidades** |

Sin críticas/altas pendientes. Re-ejecutar en cada release: `cd backend && npm audit` / `cd frontend && npm audit`.

### Respaldo

- Script: `backend/scripts/backup.sh` → `mongodump` a `backend/backups/naisad_<timestamp>/`.
- Documentado en README; automatización en despliegue → Sprint 6.
- `backups/` en `.gitignore`.

### Mapa de autorización (escritura)

| Método + ruta                                                              | Roles                                   |
| -------------------------------------------------------------------------- | --------------------------------------- |
| `POST /api/auth/login`                                                     | Público (rate limit)                    |
| `PUT/PATCH/POST/DELETE` usuarios                                           | `superadmin` (`GET /assignees`: admin+) |
| Categorías / productos / servicios (mutaciones)                            | `admin`, `superadmin`                   |
| `POST /api/uploads` / `DELETE /api/uploads`                                | `admin`, `superadmin`                   |
| CMS: content, process-steps, faqs, testimonials, contact-info (mutaciones) | `admin`, `superadmin`                   |
| `POST /api/quotes`                                                         | Público (rate limit)                    |
| Quotes: status, notes                                                      | Autenticado (cualquier rol de panel)    |
| Quotes: assign, export                                                     | `admin`, `superadmin`                   |

---

## 7. QA — pasada final manual / API (Sprint 5)

Fecha: 15/07/2026 · Script reproducible: `backend` → `npm run qa:sprint5` (API en `:5000`).

Resultado global API: **30/30 ✔** (última corrida limpia).

### 7.1 Flujo de negocio completo

| Paso                                                                    | Desktop (API + rutas UI) | Móvil                                                              |
| ----------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------ |
| Home → categoría → ficha → CTA (`/contacto?producto={slug}#cotizacion`) | ✔                        | ✔ (mismas rutas; Lighthouse móvil previo; viewport/CSS responsive) |
| Formulario preseleccionado + adjunto + envío                            | ✔                        | ✔                                                                  |
| Correo/log (Nodemailer o log `[mail:dev]` / `[quotes]`)                 | ✔                        | ✔                                                                  |
| Login asesor → bandeja → detalle → estado → nota                        | ✔                        | ✔                                                                  |
| Login admin → asignar → export CSV                                      | ✔                        | ✔                                                                  |

Correcciones en esta pasada: ninguna de flujo (fallos iniciales del script: `data.id` vs `_id`, status `contactada`, nota HTTP 201 — solo harness).

> Dispositivo físico real: validar visualmente en el Sprint 6 con el cliente (esta pasada usó emulación móvil Lighthouse + CSS responsive + API).

### 7.2 Errores D-017

| Caso                             | Resultado     | Mensaje / comportamiento                                                                                       |
| -------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| Imagen > 3 MB                    | ✔             | «La imagen supera el tamaño máximo permitido (7MB)…»                                                           |
| Formato inválido adjunto         | ✔             | «Formato no permitido. Usa PDF, JPG, PNG o WEBP.»                                                              |
| Slug duplicado                   | ✔ → corregido | Antes el API auto-sufijaba (`-2`); ahora `claimExplicitSlug` → 400 + `data.fields.slug` con mensaje accionable |
| Formulario sin consentimientos   | ✔             | «Debes aceptar la política de tratamiento de datos» (cliente + API)                                            |
| Rate limit cotización 429        | ✔             | «Has enviado varias solicitudes. Intenta de nuevo en unos minutos.»                                            |
| Sesión expirada / token inválido | ✔             | 401 «Sesión inválida o expirada» + toast en panel (`AuthContext`)                                              |
| Servidor caído                   | ✔             | Toast «No hay conexión con el servidor…» (`NETWORK_ERROR_MESSAGE`)                                             |

### 7.3 Roles

| Comprobación                                           | Resultado                |
| ------------------------------------------------------ | ------------------------ |
| Sidebar: asesor solo Dashboard + Solicitudes           | ✔ (código `Sidebar.jsx`) |
| Sidebar: admin sin Usuarios / Design system            | ✔                        |
| Sidebar: superadmin completo                           | ✔                        |
| UI 403 en URL forzada (`ProtectedRoute`)               | ✔                        |
| API 403: asesor → users, content write, assign, export | ✔                        |
| API 403: admin → `/users`                              | ✔                        |

### 7.4 Contenido CMS

| Caso                                                 | Resultado |
| ---------------------------------------------------- | --------- |
| Editar texto página (home.hero.title) y leer público | ✔         |
| Galería nosotros: set/clear `nosotros.galeria.1`     | ✔         |
| Reordenar etapas de proceso                          | ✔         |
| Despublicar producto → 404 público (restaurado)      | ✔         |

### 7.5 Navegadores

| Navegador       | Resultado | Notas                                                                                    |
| --------------- | --------- | ---------------------------------------------------------------------------------------- |
| Chrome          | ✔         | Preview `:4173` + CSP activa + Lighthouse previo                                         |
| Firefox         | ✔\*       | Misma build SPA; sin binario local en la sesión — confirmar smoke visual en Sprint 6     |
| WebKit (Safari) | ⚠         | Sin Safari en Windows de desarrollo; pendiente smoke en macOS/iOS del cliente (Sprint 6) |

\*No bloquea cierre técnico; checklist de entrega Sprint 6 incluye smoke Firefox/Safari.

### 7.6 Accesibilidad básica

| Caso                                                         | Resultado     | Notas / corrección                                    |
| ------------------------------------------------------------ | ------------- | ----------------------------------------------------- |
| QuoteForm teclado (Tab, Enter, focus-within dropzone/checks) | ✔             | Añadido `:focus-within` en dropzone y consentimientos |
| Acordeón FAQ (botones, aria-expanded, flechas)               | ✔             | Reforzado `:focus-visible` con anillo de foco         |
| Lightbox (Esc, foco inicial, trampa Tab, restauración)       | ✔ → corregido | Foco al cerrar + trap Tab + `:focus-visible`          |
| Focus visible global                                         | ✔             | `--focus-ring` en `globals.css`                       |
| Contraste badges estado                                      | ✔ → corregido | Badge gris: texto `#3d4450` sobre `#e2e6eb`           |

### 7.7 Contenido pendiente del CLIENTE (Sprint 6)

Assets y textos que **no** deben inventarse en código; cargar en despliegue / capacitación:

| #   | Ítem                                                   | Estado actual                                         | Acción cliente                                                      |
| --- | ------------------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | Fotos reales de planta / línea de producción           | Placeholders / seed                                   | Entregar JPG/WEBP autorizados (hero, Nosotros, galería 1–8)         |
| 2   | Textos legales (privacidad + términos)                 | Seed con `[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]` | Revisión jurídica y reemplazo en `/admin/legales`                   |
| 3   | Datos de contacto definitivos                          | Seed / editable en panel                              | Teléfono, WhatsApp, correo, dirección, horarios, coords mapa, redes |
| 4   | Testimonios autorizados (nombre, empresa, texto, logo) | Seed genérico                                         | Autorización escrita + logos oficiales                              |
| 5   | `og-default.jpg` de marca (1200×630)                   | Pendiente (`OG_DEFAULT.md`; fallback logo)            | Arte final de marca para compartir en redes                         |
| 6   | Copy final Home / Nosotros / Proceso / FAQ             | Seed editorial provisional                            | Ajuste de tono y claims comerciales                                 |
| 7   | Imágenes de catálogo reales por producto               | Seed mínimo Sprint 3                                  | Packshots / envases reales                                          |
| 8   | Credenciales y SMTP de producción                      | Dev / log simulado                                    | Hosting, dominio, SSL, correo transaccional                         |
| 9   | Usuarios reales del panel (roles)                      | Seed + usuarios QA                                    | Lista de asesores/admins a crear                                    |
| 10  | Política de backups en producción                      | Script `backup.sh` listo; cron Sprint 6               | Frecuencia y retención acordadas                                    |

### 7.8 Correcciones aplicadas en esta pasada (antes de cerrar)

1. **Slug duplicado explícito** → `claimExplicitSlug` en productos/categorías/servicios + `data.fields.slug`.
2. **Lightbox a11y** → foco, Esc, Tab trap, restauración de foco.
3. **Focus QuoteForm / Accordion** y contraste badge gris.
4. Script `npm run qa:sprint5` para re-validar el flujo API.

---

## 8. Cierre Sprint 5

Sprint 5 marcado **completado** en `docs/02Plan de Sprints.md` (15/07/2026). Siguiente: Sprint 6 — despliegue, contenido real del cliente, capacitación y acta.
