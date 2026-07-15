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

Usuarios — ✅ (Sprint 1)

Todas las rutas: auth + authorize('superadmin'). Password: mín. 8 caracteres con letras y números. Protecciones: no auto-desactivarse; no cambiarse el propio rol; no desactivar/degradar al último superadmin activo.

MétodoRutaAccesoDescripción
GET/users🔐 superadminListar todos (sin passwordHash), orden createdAt desc
POST/users🔐 superadminCrear { name, email, password, role }
PUT/users/:id🔐 superadminEditar name, email, role (sin contraseña)
PATCH/users/:id/password🔐 superadminCambiar contraseña { password }
PATCH/users/:id/active🔐 superadminActivar/desactivar (sin DELETE)

Cotizaciones — 🔜 (Sprint 2) ⭐

MétodoRutaAccesoDescripciónPOST/quotes🌐 (rate limit)Crear solicitud. Valida consentimientos = true. Envía correo de notificación. Acepta multipart/form-data con adjuntosGET/quotes🔐 todosListar. Query: status, search (nombre/empresa/producto), page, limit, from, toGET/quotes/:id🔐 todosDetalle completo con populate de categoría/producto/asignadoPATCH/quotes/:id/status🔐 todosCambiar estado { status } → registra en historyPOST/quotes/:id/notes🔐 todosAgregar nota interna { text }PATCH/quotes/:id/assign🔐 admin+Asignar responsable { userId }GET/quotes/export🔐 admin+Exportar CSV con filtros actualesGET/quotes/stats🔐 todosConteos por estado y del mes (dashboard)

Sin DELETE: las solicitudes nunca se eliminan (ver 04-modelo-de-datos).

Categorías — 🔜 (Sprint 3)

MétodoRutaAccesoDescripciónGET/categories🌐Solo activas, ordenadas (público)GET/categories/all🔐 admin+Todas, incluidas inactivasPOST/categories🔐 admin+CrearPUT/categories/:id🔐 admin+EditarPATCH/categories/:id/order🔐 admin+ReordenarPATCH/categories/:id/active🔐 admin+Activar/desactivar

Productos — 🔜 (Sprint 3)

MétodoRutaAccesoDescripciónGET/products🌐Publicados. Query: category (slug), featured, tagGET/products/slug/:slug🌐Ficha pública por slugGET/products/all🔐 admin+Todos, incluidos borradoresPOST/products🔐 admin+Crear (multipart para imágenes)PUT/products/:id🔐 admin+EditarPATCH/products/:id/publish🔐 admin+Publicar/despublicarPATCH/products/:id/order🔐 admin+ReordenarDELETE/products/:id🔐 admin+Borrado lógico

Servicios — 🔜 (Sprint 3)

Misma estructura que productos: GET /services 🌐, GET /services/slug/:slug 🌐, y CRUD 🔐 admin+ (/services/all, POST, PUT, PATCH publish/order, DELETE lógico).

Contenido del sitio — 🔜 (Sprint 4)

MétodoRutaAccesoDescripciónGET/content🌐Todo el contenido por claves (o ?prefix=home.)PUT/content/:key🔐 admin+Actualizar valor/imagen de una claveGET/POST/PUT/PATCH/process-steps...mixtoLectura 🌐, escritura 🔐 admin+GET/POST/PUT/PATCH/faqs...mixtoLectura 🌐 (publicadas), escritura 🔐 admin+GET/POST/PUT/PATCH/testimonials...mixtoLectura 🌐 (publicados), escritura 🔐 admin+GET/contact-info🌐Datos de contacto (footer, WhatsApp, mapa)PUT/contact-info🔐 admin+Actualizar (singleton)

Archivos — 🔜 (Sprint 3)

MétodoRutaAccesoDescripciónPOST/uploads🔐 admin+Subir imagen (valida tipo/tamaño, devuelve url)


Reglas transversales


Validación en servidor para todo body (express-validator o zod); nunca confiar en el cliente.
Rate limiting: global moderado + estricto en POST /quotes y POST /auth/login.
Sanitización de entradas (mongo-sanitize) y helmet activo.
Endpoints de escritura devuelven el recurso actualizado en data (el frontend refresca sin re-fetch).
Paginación estándar: data: { items, total, page, pages }.
Todo endpoint nuevo se documenta aquí antes de implementarse.