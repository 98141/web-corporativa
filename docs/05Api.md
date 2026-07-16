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

GET /users/assignees 🔐 admin+ — listado ligero de usuarios activos (para filtros/asignación de cotizaciones, Sprint 2).

MétodoRutaAccesoDescripción
GET/users🔐 superadminListar todos (sin passwordHash), orden createdAt desc
POST/users🔐 superadminCrear { name, email, password, role }
PUT/users/:id🔐 superadminEditar name, email, role (sin contraseña)
PATCH/users/:id/password🔐 superadminCambiar contraseña { password }
PATCH/users/:id/active🔐 superadminActivar/desactivar (sin DELETE)

Cotizaciones — ✅ (Sprint 2) ⭐

Método | Ruta | Acceso | Descripción
| --- | --- | --- | --- |
| POST | /quotes | 🌐 rate limit | Crear solicitud + adjuntos + correo async |
| GET | /quotes | 🔐 todos | Listar con filtros, búsqueda y paginación `{ items, total, page, pages }` |
| GET | /quotes/stats | 🔐 todos | Conteos por estado + total del mes |
| GET | /quotes/export | 🔐 admin+ | CSV UTF-8 BOM con filtros del listado |
| GET | /quotes/:id | 🔐 todos | Detalle populado (notas, historial, asignado) |
| PATCH | /quotes/:id/status | 🔐 todos | Cambiar estado + history |
| POST | /quotes/:id/notes | 🔐 todos | Nota interna (máx. 1000) |
| PATCH | /quotes/:id/assign | 🔐 admin+ | Asignar responsable activo |
| GET | /quotes/:id/attachments/:index | 🔐 todos | Descarga segura del adjunto |

Sin DELETE: las solicitudes nunca se eliminan (ver 04-modelo-de-datos).

Categorías — ✅ (Sprint 3)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | /categories | 🌐 | Activas, `order` asc. Incluye `description` e `image` (compatible QuoteForm). |
| GET | /categories/all | 🔐 admin+ | Todas (activas e inactivas). |
| POST | /categories | 🔐 admin+ | Crear. `name` requerido; slug auto si no viene. |
| PUT | /categories/:id | 🔐 admin+ | Actualizar. |
| PATCH | /categories/:id/order | 🔐 admin+ | Reordenar (ver estrategia abajo). |
| PATCH | /categories/:id/active | 🔐 admin+ | Activar/desactivar. Al desactivar, sus productos dejan de listarse en GET públicos. |

Productos — ✅ (Sprint 3)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | /products | 🌐 | Publicados, no eliminados, de categoría activa. Query: `category` (slug), `featured`, `tag`, `search`. Devuelve `shortDesc`, `image` (=images[0]), `tags`, slug de categoría. |
| GET | /products/slug/:slug | 🌐 | Ficha completa publicada; 404 si borrador, eliminado o categoría inactiva. |
| GET | /products/all | 🔐 admin+ | No eliminados. Query: `category`, `published`, `featured`, `search`. |
| POST | /products | 🔐 admin+ | Crear (imágenes = urls de `/uploads`). |
| PUT | /products/:id | 🔐 admin+ | Actualizar. |
| PATCH | /products/:id/publish | 🔐 admin+ | Body `{ published }`. |
| PATCH | /products/:id/feature | 🔐 admin+ | Body `{ featured }`. |
| PATCH | /products/:id/order | 🔐 admin+ | Reordenar dentro de la misma categoría. |
| DELETE | /products/:id | 🔐 admin+ | Borrado lógico: `published:false` + `deleted:true`. Nunca físico (preserva populate de cotizaciones). |

**Panel admin — guardado de producto:** «Guardar borrador» permanece en el editor (si es alta nueva, navega a `/admin/productos/:id/editar`). «Guardar y publicar» redirige a la lista `/admin/productos`.

Servicios — ✅ (Sprint 3)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | /services | 🌐 | Publicados y no eliminados. Query: `search`. |
| GET | /services/slug/:slug | 🌐 | Ficha completa publicada; 404 si borrador/eliminado. |
| GET | /services/all | 🔐 admin+ | No eliminados. Query: `published`, `search`. |
| POST | /services | 🔐 admin+ | Crear. |
| PUT | /services/:id | 🔐 admin+ | Actualizar. |
| PATCH | /services/:id/publish | 🔐 admin+ | Body `{ published }`. |
| PATCH | /services/:id/order | 🔐 admin+ | Reordenar (estrategia abajo). |
| DELETE | /services/:id | 🔐 admin+ | Borrado lógico (`published:false` + `deleted:true`). |

**Estrategia de orden (categorías, productos, servicios):** `PATCH .../order` con body `{ direction: "up" | "down" }`. Intercambia posición con el vecino en la lista ordenada por `order` asc y reindexa `order` = 0..n-1. En productos el alcance son los hermanos de la misma categoría (no eliminados).

Archivos — ✅ (Sprint 3)

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | /uploads | 🔐 admin+ | Subir 1 imagen (jpg/png/webp, máx 3MB). Multer + sharp (máx 1600px + thumb 400px `-thumb`). Responde `{ url, thumbUrl }`. |

Estático público: `GET /uploads/images/*` (catálogo). Los adjuntos de cotizaciones siguen protegidos.

Contenido del sitio — 🔜 (Sprint 4)

MétodoRutaAccesoDescripciónGET/content🌐Todo el contenido por claves (o ?prefix=home.)PUT/content/:key🔐 admin+Actualizar valor/imagen de una claveGET/POST/PUT/PATCH/process-steps...mixtoLectura 🌐, escritura 🔐 admin+GET/POST/PUT/PATCH/faqs...mixtoLectura 🌐 (publicadas), escritura 🔐 admin+GET/POST/PUT/PATCH/testimonials...mixtoLectura 🌐 (publicados), escritura 🔐 admin+GET/contact-info🌐Datos de contacto (footer, WhatsApp, mapa)PUT/contact-info🔐 admin+Actualizar (singleton)


Reglas transversales


Validación en servidor para todo body (express-validator o zod); nunca confiar en el cliente.
Rate limiting: global moderado + estricto en POST /quotes y POST /auth/login.
Sanitización de entradas (mongo-sanitize) y helmet activo.
Endpoints de escritura devuelven el recurso actualizado en data (el frontend refresca sin re-fetch).
Paginación estándar: data: { items, total, page, pages }.
Todo endpoint nuevo se documenta aquí antes de implementarse.