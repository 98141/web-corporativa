05 — Contrato de la API

Sitio Web Corporativo — Industrias Naisad

Fuente de verdad de los endpoints. Se actualiza al cierre de cada sprint: 🔜 planeado · 🔧 en construcción · ✅ implementado.
Base: /api · Formato de respuesta estándar en TODOS los endpoints:

json{ "success": true, "data": {}, "message": "Descripción del resultado" }

Errores: mismo formato con success: false y código HTTP apropiado (400 validación, 401 sin sesión, 403 sin permiso, 404 no encontrado, 429 rate limit, 500 interno).
Autenticación: header Authorization: Bearer <JWT>.
Leyenda de acceso: 🌐 público · 🔐 autenticado · roles entre paréntesis.

Salud — ✅ (Sprint 0)

MétodoRutaAccesoDescripciónGET/health🌐Estado de la API ({ status, uptime })

Autenticación — ✅ (Sprint 1)

MétodoRutaAccesoDescripción
POST/auth/login🌐Body { email, password } → { token, user }. Rate limit: 5 intentos/IP cada 15 min. Errores de credenciales o usuario inactivo → 401 "Credenciales incorrectas".
GET/auth/me🔐 todosUsuario actual desde el token. Sin token/inválido/expirado/inactivo → 401 "Sesión inválida o expirada".
PATCH/auth/me/password🔐 todosBody `{ currentPassword, newPassword }`. Valida contraseña actual y fortaleza; actualiza `passwordChangedAt` y responde `{ token, user }` para conservar la sesión actual. Los JWT anteriores quedan invalidados.
PATCH/auth/me/avatar🔐 todosMultipart `avatar` (JPG/PNG/WEBP real, magic bytes, máximo 3MB) o JSON `{ remove: true }`. Recorta/re-codifica a 200×200 y guarda en Cloudinary (`c_fill,g_face`) o fallback local de desarrollo.

GET /users/assignees 🔐 admin+ — listado ligero de usuarios activos (para filtros/asignación de cotizaciones, Sprint 2).

MétodoRutaAccesoDescripción
GET/users🔐 superadminListar todos (sin passwordHash), orden createdAt desc
POST/users🔐 superadminCrear { name, email, password, role }. Contraseña: mínimo 8, mayúscula, minúscula, número y carácter especial.
PUT/users/:id🔐 superadminEditar name, email, role (sin contraseña)
PATCH/users/:id/password🔐 superadminCambiar contraseña { password }, con los mismos requisitos de seguridad de creación. Actualiza `passwordChangedAt` e invalida las sesiones del usuario.
PATCH/users/:id/active🔐 superadminActivar/desactivar (sin DELETE)

Cotizaciones — ✅ (Sprint 2) ⭐

| Método | Ruta                           | Acceso        | Descripción                                                               |
| ------ | ------------------------------ | ------------- | ------------------------------------------------------------------------- |
| POST   | /quotes                        | 🌐 rate limit | Crear solicitud + adjuntos + correo async. `project.items` requiere 1–10 categorías únicas; hasta 30 productos publicados, cada uno perteneciente a su categoría. `project.presentations[]` usa valores de `/config/presentations`; `presentationOther` es obligatorio al incluir `otra`. |
| GET    | /quotes                        | 🔐 todos      | Listar con filtros, búsqueda y paginación `{ items, total, page, pages }`. Query `category` busca tanto en `project.items.category` como en el campo singular legado. Para asesor, el servidor fuerza `assignedTo = usuario actual`. |
| GET    | /quotes/stats                  | 🔐 todos      | Conteos globales por estado + total del mes. Para asesor agrega `assignedToMe: { byStatus, monthTotal }`. |
| GET    | /quotes/export                 | 🔐 admin+     | CSV UTF-8 BOM con filtros del listado                                     |
| GET    | /quotes/:id                    | 🔐 todos      | Detalle populado (notas, historial, asignado) + `validTransitions` e `isTerminal`. Asesor ajeno → 403. |
| PATCH  | /quotes/:id/status             | 🔐 todos      | Body `{ status, comment }`; comentario 5–500. Valida flujo consecutivo y guarda history. Asesor ajeno → 403. |
| POST   | /quotes/:id/notes              | 🔐 todos      | Nota interna (máx. 1000)                                                  |
| PATCH  | /quotes/:id/assign             | 🔐 admin+     | Asignar responsable activo                                                |
| GET    | /quotes/:id/attachments/:index | 🔐 todos      | Descarga segura del adjunto. Asesor ajeno → 403. |
| GET    | /quotes/:id/attachments/:index/view | 🔐 todos | Entrega autenticada inline con MIME verificado para visor. Asesor ajeno → 403. |

Sin DELETE: las solicitudes nunca se eliminan (ver 04-modelo-de-datos).

**Flujo de estado (D-024):** `nueva → contactada → en_analisis → cotizacion_enviada → en_negociacion → aprobada`. Desde cualquier estado activo se permite además `rechazada` o `cerrada`. `aprobada` significa venta concretada; `cerrada` significa oportunidad cancelada/cerrada sin venta. `aprobada`, `rechazada` y `cerrada` son terminales. Una transición inválida responde 400. Las entradas históricas anteriores pueden no incluir `comment`.

**Adjuntos (D-023):** `POST /quotes` acepta hasta 3 archivos de 5 MB (JPG/PNG/WEBP/PDF). Extensión, MIME declarado y magic bytes deben coincidir; las imágenes son decodificadas y re-codificadas antes de persistirse. Archivo discordante → 400 `El archivo no corresponde a su formato declarado`.

**Selección múltiple (D-030):** las solicitudes nuevas envían
`project.items: [{ category, products: [] }]`, `project.presentations: []` y
opcionalmente `project.presentationOther`. Los campos singulares históricos se
mantienen en respuestas y todos los consumidores aplican fallback sin migración.

Configuración pública

| Método | Ruta | Acceso | Descripción |
| ------ | ---- | ------ | ----------- |
| GET | /config/presentations | 🌐 | Opciones `{ value, label }` para presentaciones: 500 ml, 1 L, 2 L, galón, garrafa 20 L, sachet, doypack, barra y otra. |

Categorías — ✅ (Sprint 3)

| Método | Ruta                   | Acceso    | Descripción                                                                         |
| ------ | ---------------------- | --------- | ----------------------------------------------------------------------------------- |
| GET    | /categories            | 🌐        | Activas, `order` asc. Incluye `description` e `image` (compatible QuoteForm).       |
| GET    | /categories/all        | 🔐 admin+ | Todas (activas e inactivas).                                                        |
| POST   | /categories            | 🔐 admin+ | Crear. `name` requerido; slug auto si no viene.                                     |
| PUT    | /categories/:id        | 🔐 admin+ | Actualizar.                                                                         |
| PATCH  | /categories/:id/order  | 🔐 admin+ | Reordenar (ver estrategia abajo).                                                   |
| PATCH  | /categories/:id/active | 🔐 admin+ | Activar/desactivar. Al desactivar, sus productos dejan de listarse en GET públicos. |

Productos — ✅ (Sprint 3)

| Método | Ruta                  | Acceso    | Descripción                                                                                                                                                                   |
| ------ | --------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | /products             | 🌐        | Publicados, no eliminados, de categoría activa. Query: `category` (slug), `featured`, `tag`, `search`. Devuelve `shortDesc`, `image` (=images[0]), `tags`, slug de categoría. |
| GET    | /products/slug/:slug  | 🌐        | Ficha completa publicada; 404 si borrador, eliminado o categoría inactiva.                                                                                                    |
| GET    | /products/all         | 🔐 admin+ | No eliminados. Query: `category`, `published`, `featured`, `search`.                                                                                                          |
| POST   | /products             | 🔐 admin+ | Crear (imágenes = urls de `/uploads`).                                                                                                                                        |
| PUT    | /products/:id         | 🔐 admin+ | Actualizar.                                                                                                                                                                   |
| PATCH  | /products/:id/publish | 🔐 admin+ | Body `{ published }`.                                                                                                                                                         |
| PATCH  | /products/:id/feature | 🔐 admin+ | Body `{ featured }`.                                                                                                                                                          |
| PATCH  | /products/:id/order   | 🔐 admin+ | Reordenar dentro de la misma categoría.                                                                                                                                       |
| DELETE | /products/:id         | 🔐 admin+ | Borrado lógico: `published:false` + `deleted:true`. Nunca físico (preserva populate de cotizaciones).                                                                         |

**Panel admin — guardado de producto:** «Guardar borrador» permanece en el editor (si es alta nueva, navega a `/admin/productos/:id/editar`). «Guardar y publicar» redirige a la lista `/admin/productos`.

Servicios — ✅ (Sprint 3)

| Método | Ruta                  | Acceso    | Descripción                                          |
| ------ | --------------------- | --------- | ---------------------------------------------------- |
| GET    | /services             | 🌐        | Publicados y no eliminados. Query: `search`.         |
| GET    | /services/slug/:slug  | 🌐        | Ficha completa publicada; 404 si borrador/eliminado. |
| GET    | /services/all         | 🔐 admin+ | No eliminados. Query: `published`, `search`.         |
| POST   | /services             | 🔐 admin+ | Crear.                                               |
| PUT    | /services/:id         | 🔐 admin+ | Actualizar.                                          |
| PATCH  | /services/:id/publish | 🔐 admin+ | Body `{ published }`.                                |
| PATCH  | /services/:id/order   | 🔐 admin+ | Reordenar (estrategia abajo).                        |
| DELETE | /services/:id         | 🔐 admin+ | Borrado lógico (`published:false` + `deleted:true`). |

**Estrategia de orden (categorías, productos, servicios):** `PATCH .../order` con body `{ direction: "up" | "down" }`. Intercambia posición con el vecino en la lista ordenada por `order` asc y reindexa `order` = 0..n-1. En productos el alcance son los hermanos de la misma categoría (no eliminados).

Archivos — ✅ (Sprint 3)

| Método | Ruta     | Acceso    | Descripción                                                                                                                                                                                                 |
| ------ | -------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | /uploads | 🔐 admin+ | Subir 1 imagen (jpg/png/webp, máx 7MB). Multer en memoria → Cloudinary (`naisad/images`) o fallback local en dev. Responde `{ url, thumbUrl, publicId }` (`url` w_1600 / `thumbUrl` w_400, `f_auto,q_auto`). |
| DELETE | /uploads | 🔐 admin+ | Body `{ url }`. Elimina el recurso en Cloudinary (public_id derivado de la URL) o el archivo local. Mejor esfuerzo: si el destroy falla se loguea y no se bloquea al admin.                               |

Estático público (transición): `GET /uploads/images/*` sigue activo para URLs antiguas. Los adjuntos de cotizaciones siguen protegidos y locales (`uploads/quotes`).

SEO técnico — ✅ (Sprint 5)

| Método | Ruta         | Acceso | Descripción                                                                                                                                                                                                                     |
| ------ | ------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | /sitemap.xml | 🌐     | Sitemap dinámico: rutas estáticas públicas + `/producto/:slug` publicados + `/productos/:categoria` activas + `/soluciones/:slug` publicados. `lastmod` desde `updatedAt`. Caché en memoria 1 h (`X-Sitemap-Cache: HIT\|MISS`). |
| GET    | /robots.txt  | 🌐     | `Allow: /`; `Disallow: /admin` y `/api`. `Sitemap:` apunta a `{PUBLIC_URL}/sitemap.xml` (`PUBLIC_URL` o fallback `CLIENT_URL`).                                                                                                 |

**Notas:** ambas rutas viven en la raíz del servidor Express (fuera de `/api`). En producción el reverse proxy debe exponerlas en el mismo host público. Frontend: meta OG/Twitter + JSON-LD Organization (global), Product (ficha, sin offers/price — D-001) y FAQPage.

Contenido del sitio — ✅ (Sprint 4)

| Método                                     | Ruta                      | Acceso    | Descripción                                                                               |
| ------------------------------------------ | ------------------------- | --------- | ----------------------------------------------------------------------------------------- |
| GET                                        | /content                  | 🌐        | Contenido por claves. Query `prefix` (ej. `home.`) → `{ key: { value, image, type } }`.   |
| PUT                                        | /content/:key             | 🔐 admin+ | Upsert. **Lista blanca** en `backend/src/config/contentKeys.js`; clave desconocida → 400. |
| GET                                        | /about-sections           | 🌐        | Secciones activas de Nosotros, orden ascendente.                                          |
| GET                                        | /about-sections/all       | 🔐 admin+ | Secciones activas e inactivas; excluye borrado lógico.                                    |
| POST                                       | /about-sections           | 🔐 admin+ | Crear `{ title, subtitle, content, image, style, active }`.                                |
| PUT                                        | /about-sections/:id       | 🔐 admin+ | Actualizar sección; con imagen se fuerza `style: imagen`.                                 |
| PATCH                                      | /about-sections/:id/order | 🔐 admin+ | Reordenar con `{ direction: "up"|"down" }`.                                               |
| PATCH                                      | /about-sections/:id/active | 🔐 admin+ | Activar/desactivar con `{ active }`.                                                      |
| DELETE                                     | /about-sections/:id       | 🔐 admin+ | Borrado lógico (`deleted: true`, `active: false`).                                        |
| GET                                        | /process-steps            | 🌐        | Etapas activas, orden asc.                                                                |
| GET                                        | /process-steps/all        | 🔐 admin+ | Todas.                                                                                    |
| POST                                       | /process-steps            | 🔐 admin+ | Crear.                                                                                    |
| PUT                                        | /process-steps/:id        | 🔐 admin+ | Actualizar.                                                                               |
| PATCH                                      | /process-steps/:id/order  | 🔐 admin+ | `{ direction: "up"\|"down" }`.                                                            |
| PATCH                                      | /process-steps/:id/active | 🔐 admin+ | `{ active }`.                                                                             |
| GET                                        | /faqs                     | 🌐        | Publicadas.                                                                               |
| GET                                        | /faqs/all                 | 🔐 admin+ | Todas.                                                                                    |
| POST / PUT / PATCH publish\|order / DELETE | /faqs…                    | 🔐 admin+ | CRUD; DELETE = despublicar.                                                               |
| GET                                        | /testimonials             | 🌐        | Publicados por `order` asc. Query opcional `limit` (1–100). Devuelve `{ items, total }`. |
| GET                                        | /testimonials/all         | 🔐 admin+ | Todos.                                                                                    |
| POST / PUT / PATCH publish\|order / DELETE | /testimonials…            | 🔐 admin+ | CRUD; DELETE = despublicar.                                                               |
| GET                                        | /contact-info             | 🌐        | Singleton (se crea vacío si no existe).                                                   |
| PUT                                        | /contact-info             | 🔐 admin+ | Actualizar singleton.                                                                     |

**Galería Nosotros:** no hay type `gallery`. Se usan claves `nosotros.galeria.1` … `nosotros.galeria.8` con `type: image` (campo `image` / `value` según uso). Documentado en contentKeys.

**Legales:** claves `legal.privacidad` y `legal.terminos` (richtext). Edición en `/admin/legales` (módulo dedicado; no mezclado con Nosotros). Seed incluye plantilla colombiana con aviso `[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]`.

**HTML administrable (D-029):** `AboutSection.content` y todo
`SiteContent.type = richtext` se sanitizan en servidor antes de guardar.
Solo se conservan `p`, `br`, `strong`, `em`, `ul`, `ol` y `li`, sin atributos.
Scripts, handlers (`onerror`), iframes, estilos, enlaces e imágenes embebidas se
eliminan aunque la petición no provenga del editor.

Textareas HTML reemplazados por `RichTextEditor`: contenido de cada sección en
`/admin/nosotros` (incluye los antiguos intro, historia, misión, visión,
valores, infraestructura y calidad tras migración) y política/terminos en
`/admin/legales`. Las descripciones de producto y servicio siguen siendo texto
plano y no se renderizan como HTML.

Seed: `npm run seed:content` (home._, nosotros._, legal.\*, 8 process-steps, 5 FAQs, ContactInfo placeholder).

Migración D-028: `npm run migrate:about`. Es idempotente y crea siete
secciones desde las claves históricas de Nosotros; copia las dos primeras
imágenes disponibles de la galería a Infraestructura y Calidad sin modificar
los ocho slots originales.

Reglas transversales

Validación en servidor para todo body (express-validator o zod); nunca confiar en el cliente.
Rate limiting: global moderado + estricto en POST /quotes y POST /auth/login.
Sanitización de entradas (mongo-sanitize) y helmet activo.
Endpoints de escritura devuelven el recurso actualizado en data (el frontend refresca sin re-fetch).
Paginación estándar: data: { items, total, page, pages }.
Todo endpoint nuevo se documenta aquí antes de implementarse.

Errores — ✅ (D-017, Sprint 4)

Estándar: el mensaje debe decir **qué falló** y **cómo corregirlo**. Si el error pertenece a un campo, la respuesta incluye `data.fields` para que el frontend lo pinte bajo el input (sin toast duplicado).

Formato:

```json
{
  "success": false,
  "data": {
    "fields": {
      "email": "Ya existe un registro con este correo electrónico. Usa otro valor e intenta de nuevo."
    }
  },
  "message": "Ya existe un registro con este correo electrónico. Usa otro valor e intenta de nuevo."
}
```

| Caso                                              | HTTP | Mensaje (ejemplo)                                                                               | `data.fields`           |
| ------------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------- | ----------------------- |
| Validación express-validator / Mongoose           | 400  | Lista de problemas en español                                                                   | Sí, por campo           |
| Clave duplicada (11000)                           | 400  | `Ya existe un registro con este {campo}. Usa otro valor e intenta de nuevo.`                    | Sí (`email`, `slug`, …) |
| Multer LIMIT_FILE_SIZE (imagen 7MB / adjunto 5MB) | 400  | `La imagen/archivo supera el tamaño máximo permitido (NMB). Reduce su peso e intenta de nuevo.` | No                      |
| Multer LIMIT_FILE_COUNT 7MB                       | 400  | `Máximo N archivos por envío. Quita algunos e intenta de nuevo.`                                | No                      |
| Tipo de archivo no permitido                      | 400  | `Formato no permitido. Usa JPG, PNG o WEBP.` (o PDF en adjuntos)                                | No                      |
| CastError ObjectId                                | 404  | `El recurso solicitado no existe. Verifica el enlace o selecciona otro elemento.`               | No                      |
| Body JSON demasiado grande                        | 413  | `El contenido enviado es demasiado grande. Reduce el tamaño…`                                   | No                      |
| Sin red / timeout (frontend)                      | —    | `No hay conexión con el servidor. Verifica tu internet e intenta de nuevo.`                     | —                       |

Frontend: si hay `data.fields` → error bajo cada campo + foco al primero; toast solo para errores sin campo (red, 5xx, 429). ImageUploader y QuoteForm validan peso/tipo **antes** de enviar y muestran el motivo por archivo (`logo.png — supera 7MB (pesa 4.2MB)`).
