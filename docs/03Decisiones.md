03 — Registro de Decisiones

Sitio Web Corporativo — Industrias Naisad


Cada decisión importante del proyecto queda registrada aquí con su motivo. Formato: ID · decisión · motivo · fecha · estado. Agregar nuevas decisiones al final. Nunca borrar: si una decisión se revierte, se marca como "reemplazada por D-XXX".




| ID | Decisión | Motivo | Fecha | Estado |
| --- | --- | --- | --- | --- |
| D-001 | El sitio no es un ecommerce: sin carrito, precios, stock ni pagos en línea. | Cada producto de maquila requiere cotización personalizada (fórmula, presentación, cantidad, empaque). La conversión es la solicitud de cotización. | 15/07/2026 | Vigente |
| D-002 | Productos y Servicios se mantienen separados (colecciones y páginas distintas). | Cumplen funciones diferentes: productos = qué puede fabricar la planta; servicios = qué hace Naisad por el cliente. Unirlos confunde la navegación y el modelo de datos. | 15/07/2026 | Vigente |
| D-003 | Se elimina "desarrollo de fórmulas" de todo el proyecto (alcance, sitio, formulario). | Naisad no ofrece este servicio. El formulario solo pregunta si el cliente tiene fórmula propia o usará una fórmula estándar de Naisad. | 15/07/2026 | Vigente |
| D-004 | El formulario de cotización vive dentro de /contacto con ancla #cotizacion; no existe página /cotizacion. | Un solo punto de conversión simplifica la navegación y evita duplicar formularios. El botón del navbar y los CTAs de producto apuntan a la misma ancla. | 15/07/2026 | Vigente |
| D-005 | Los CTAs de ficha de producto usan /contacto#cotizacion?producto=slug para preseleccionar el producto en el formulario. | Reduce fricción: el visitante no repite información que ya expresó al navegar. | 15/07/2026 | Vigente |
| D-006 | Valores y Galería no son páginas independientes; se integran en Nosotros (y galería también en Inicio). | El sitio anterior las tenía separadas y fragmentaba contenido escaso. Menos clics, páginas más completas. | 15/07/2026 | Vigente |
| D-007 | Stack: MERN — React 18 + Vite, Express, MongoDB/Mongoose, JWT. CSS puro con variables (sin Tailwind ni librerías UI). | Requisito del contratante; CSS propio garantiza identidad visual única y control total de los tokens aprobados. | 15/07/2026 | Vigente |
| D-008 | Tokens de diseño aprobados: rojo #c8322b + navy #1f2b4d + neutros + colores de estado; tipografía Manrope (títulos) + Inter (cuerpo). Fuente de verdad: frontend/src/styles/variables.css. | Colores heredados de la marca ya aprobados por el cliente. Se extendieron con estados y escala tipográfica para que Cursor/Claude no improvisen. Prohibido hardcodear valores. | 15/07/2026 | Vigente |
| D-009 | LoadingOverlay global obligatorio: pantalla completa con logo Naisad, activado en cambios de ruta y en toda petición a la API (contador anti-parpadeo, escape con skipLoading). | Requisito explícito del contratante: el usuario/admin siempre debe saber que algo está cargando. | 15/07/2026 | Vigente |
| D-010 | Toasts grandes y visibles centrados en la parte superior; éxito se autocierra en 4s con barra de tiempo; los de error requieren cierre manual. | Requisito explícito: nada de confirmaciones pequeñas que el admin no pueda validar. El error persistente garantiza que un fallo de guardado nunca pase desapercibido. | 15/07/2026 | Vigente |
| D-011 | Roles: superadministrador, administrador, asesor comercial. El asesor solo gestiona solicitudes. | Separación de responsabilidades: el equipo comercial no debe poder alterar contenido ni configuración. | 15/07/2026 | Vigente |
| D-012 | Contenido administrable vs. estructura en código: textos/imágenes/orden desde el CMS; layout/componentes/seguridad/validaciones en código. | Evita que el administrador rompa el diseño o la lógica editando contenido. | 15/07/2026 | Vigente |
| D-013 | Modelo comercial: desarrollo $7.000.000 COP en 2 pagos (50/50); hosting + dominio $600.000 COP anual; mantenimiento anual o a convenir (independiente del desarrollo); capacitación de ciberseguridad incluida sin costo. | Acordado en la propuesta comercial enviada al cliente. | 15/07/2026 | Vigente |
| D-014 | La documentación vive en /docs dentro del repo + PROJECT_CONTEXT.md en la raíz. 04-modelo-de-datos.md y 05-api.md se actualizan al cierre de cada sprint. | Cursor/Claude leen el contexto directamente del repo; las decisiones no se rediscuten; sirve como evidencia de entregables. | 15/07/2026 | Vigente |
| D-015 | La ruta `/admin/design-system` se mantiene como referencia interna de tokens y tipografías, protegida solo para superadmin. | Sirve para validar el sistema visual del panel sin exponerla a admin/asesor; no forma parte del producto final orientado al cliente. | 15/07/2026 | Vigente |
| D-016 | En Sprint 2 se crean modelos mínimos de Category `{ name, slug, active }` y Product `{ name, slug, category, published }` + seed `npm run seed:catalog`, para que QuoteRequest y el formulario público puedan referenciar catálogo antes del CMS completo. **Saldada en Sprint 3:** Category, Product y Service quedan con el esquema completo de docs/04 (campos D-016 preservados; sin romper referencias existentes). | Category/Product completos son del Sprint 3; adelantar solo campos estables evita bloquear cotizaciones y permite extender el modelo después sin romper referencias. | 15/07/2026 | Saldada (Sprint 3) |
| D-017 | Todo error mostrado al usuario o al admin debe decir **qué falló** y **cómo corregirlo**. Prohibidos mensajes genéricos (“Error al subir”, “Algo salió mal”) cuando la causa es conocible. Validaciones incluyen `data.fields` para pintar bajo el campo; el toast solo cubre errores sin campo (red, 500, 429). | Reduce fricción de soporte y evita que el admin/visitante no sepa qué hacer ante un fallo. | 15/07/2026 | Vigente |
| D-018 | Textos legales (`legal.privacidad`, `legal.terminos`) se administran en `/admin/legales` (módulo dedicado), no en Nosotros. Seed con plantilla Ley 1581 y aviso `[REVISAR CON EL CLIENTE ANTES DE PUBLICAR]`. | Separa contenido legal de contenido institucional; facilita revisión jurídica independiente. | 15/07/2026 | Vigente |
| D-019 | SEO técnico: meta/OG/Twitter vía `Seo`, JSON-LD Organization + Product (sin offers/price, D-001) + FAQPage; `GET /sitemap.xml` y `GET /robots.txt` en Express (fuera de `/api`) con `PUBLIC_URL`. | Cumple meta Lighthouse SEO ≥90 sin acoplar crawlers al SPA puro; Product sin precio evita señal de ecommerce. | 15/07/2026 | Vigente |

Plantilla para nuevas decisiones

| D-0XX | [Decisión en una frase] | [Por qué se tomó / qué alternativa se descartó] | DD/MM/AAAA | Vigente |