02 — Plan de Sprints

Sitio Web Corporativo — Industrias Naisad


Versión: 1.1 · Duración estimada total: ~8 semanas · Los prompts detallados de cada sprint se generan en documentos independientes al iniciar cada uno.




Sprint 0 — Fundaciones e infraestructura (1 semana) ✅ documento generado

Repositorio (client React+Vite / server Express), conexión MongoDB, sistema de diseño con tokens aprobados, componentes UI base, LoadingOverlay global, sistema de Toasts, Navbar + Footer + botón WhatsApp, todas las rutas públicas como placeholders con lazy loading, cliente axios con interceptores, GET /api/health.

Cierre: checklist de 12 puntos del documento del sprint.


Sprint 1 — Autenticación, usuarios y roles (1 semana)


Modelo User, login JWT, middleware auth + authorize(roles).
CRUD de usuarios (solo superadmin) + seed inicial de superadministrador.
Frontend: login del panel, contexto de sesión, rutas protegidas, AdminLayout funcional, logout, manejo de 401.


Matriz de permisos:

MóduloSuperadminAdminAsesorUsuarios✔✖✖Contenido (institucional, inicio, catálogo, proceso)✔✔✖Solicitudes de cotización✔✔✔Configuración (contacto, SEO global)✔✔✖

Cierre: un asesor recibe 403 en endpoints de contenido; contraseñas hasheadas; sesión persiste al recargar.


Sprint 2 — Módulo de cotizaciones (1.5 semanas) — ✅ cerrado 15/07/2026

El corazón del negocio. QuoteRequest completo, endpoint público con validación + rate limiting, adjuntos (multer), correo de notificación (Nodemailer), bandeja admin con filtros/búsqueda/paginación, cambio de estado con historial, notas internas, exportación CSV/Excel, componente QuoteForm embebido en /contacto#cotizacion con preselección de producto por query param.

Cierre: flujo completo visitante → BD → correo → panel → gestión, verificado (API e2e + build frontend). Category/Product mínimos (D-016) para no bloquear referencias.


Sprint 3 — Catálogo: categorías, productos y servicios (1.5 semanas) — ✅ cerrado 15/07/2026

CRUD de Category, Product, Service (lectura pública / escritura protegida), gestión de imágenes, slugs únicos, publicar/despublicar, orden manual, destacados, SEO por elemento. Frontend público del catálogo y fichas. Panel de gestión con galería y ordenamiento. Seed con el contenido inicial de las tres categorías.

Cierre: borradores invisibles en público; orden del panel = orden del sitio; CTA de cada ficha preselecciona el producto en el formulario (`/contacto?producto={slug}#cotizacion`).


Sprint 4 — Contenido institucional y páginas públicas (1.5 semanas) — ✅ cerrado 15/07/2026

SiteContent por claves, ProcessStep, FAQ, Testimonial, ContactInfo. Páginas finales: Inicio, Nosotros (secciones + galería + lightbox), Proceso de maquila (timeline), Contacto (info + mapa + QuoteForm), FAQ (acordeón), legales (`legal.*`). Panel admin de contenido (grupo Contenido) + `/admin/legales`. `PublicSiteContext` cachea contact-info y alimenta WhatsApp flotante y footer.

Cierre: texto/imagen de contenido editorial y contacto editable desde el panel; estructura de layout/navegación en código (D-012). Seed `npm run seed:content` incluye legal con aviso `[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]`.


Sprint 5 — Dashboard, SEO y calidad (1 semana) — ✅ cerrado 15/07/2026

Dashboard con métricas de solicitudes, meta tags dinámicos + sitemap + robots, optimización de imágenes y lazy loading, auditoría Lighthouse (meta ≥90 en rendimiento y SEO), revisión responsive, seguridad (helmet/CSP, CORS, sanitización, rate limiting), prueba end-to-end del flujo crítico + pasada QA documentada en `docs/06-calidad.md`.

**Cierre:** SEO técnico 100 · Performance ~80 en SPA local (bloqueo justificado sin SSR) · seguridad verificada · QA manual/API 30/30 ✔ · lista de pendientes del cliente para Sprint 6.


Sprint 6 — Despliegue, capacitación y entrega (0.5–1 semana)

Producción (hosting + dominio + SSL), correo de producción, backups de BD, carga de contenido real del cliente, manual breve del panel, capacitación de ciberseguridad incluida en la propuesta comercial, acta de entrega (activa el segundo pago).


Definition of Done (todo sprint)


Sin errores de lint; endpoints con permisos correctos por rol.
UI responsive verificada en móvil y escritorio.
LoadingOverlay y Toasts integrados en toda operación de carga/guardado.
Contenido administrable cuando aplique; sin datos sensibles hardcodeados.
04-modelo-de-datos.md y 05-api.md actualizados con lo construido.