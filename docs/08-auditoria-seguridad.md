# 08 — Auditoría de Seguridad y Robustez

Sitio Web Corporativo — Industrias Naisad

Fecha auditoría (Fase 1): 16/07/2026 · Fecha correcciones (Fase 2): 16/07/2026 · Alcance: `backend/src` + `frontend/src` (código real, sin asumir por nombre de archivo) · Sprints 0–5 cerrados.
Aprobado por el usuario: corregir **todos** los hallazgos, en lotes de severidad (ALTO → MEDIO → BAJO), verificando el flujo de negocio completo (`npm run qa:sprint5`) entre lote y lote. El registro de qué se cambió y cómo se verificó está en la §5.

---

## 0. Resumen ejecutivo

El backend está considerablemente más endurecido de lo que suele encontrarse en un Sprint 5: JWT sin datos sensibles + verificación de usuario activo en cada request, `express-mongo-sanitize` global, regex de búsqueda escapados, `isMongoId()` delante de toda consulta por `:id`, descarga de adjuntos con `path.resolve` + verificación de prefijo, subida de imágenes reprocesada con `sharp` (que además actúa como validador de contenido real, no solo de extensión), `passwordHash` con `select:false` + `toJSON` que lo elimina, y populates que nunca traen campos sensibles.

No se encontró ningún hallazgo **CRÍTICO**. Se encontró **1 ALTO** (configuración de proxy incoherente con el rate limiting, relevante para el despliegue de producción con reverse proxy que los propios docs prevén), **4 MEDIO** y **6 BAJO**, más notas operativas sin acción de código.

| Severidad | Cantidad | Corregidos |
| --- | --- | --- |
| Crítico | 0 | — |
| Alto | 1 | 1 |
| Medio | 4 | 4 |
| Bajo | 6 | 5 (H-09 no se aplicó: decisión del proyecto, ver §5) |

**Estado (16/07/2026, Fase 2 cerrada):** 10 de 11 hallazgos corregidos y verificados con `npm run qa:sprint5` (30/30) en tres lotes de commits (ALTO → MEDIO → BAJO). H-09 quedó documentado como decisión consciente de no aplicar. H-11 (nota operativa) resuelto localmente sin commit (`.env` no se versiona).

---

## 1. Tabla de hallazgos

| ID | Severidad | Estado | Descripción | Archivo:línea | Riesgo real |
| --- | --- | --- | --- | --- | --- |
| H-01 | **ALTO** | ✅ Corregido | No hay `app.set("trust proxy", ...)` en Express, pero los docs (05-api §SEO, 06-calidad) asumen un reverse proxy en producción. | `backend/src/app.js` (falta antes de L14) | Detrás de un proxy, `express-rate-limit` v8 valida `X-Forwarded-For` contra el ajuste `trust proxy`; sin configurarlo, o bien todos los clientes comparten la IP del proxy (el límite de login 5/15min y de cotizaciones 3/10min deja de proteger por IP real — un atacante detrás del mismo proxy no es diferenciable de otro), o la librería lanza error de validación en cada request. El control de fuerza bruta de `/auth/login` es justamente el que más depende de esto. |
| H-02 | MEDIO | ✅ Corregido | `JSON.stringify(item)` se inyecta sin escapar en un `<script type="application/ld+json">` vía `dangerouslySetInnerHTML`. Campos admin-editables (`Product.name`, `seo.description`/`shortDesc`, `Category.name`, `FAQ.question/answer`) llegan sin sanitizar a ese JSON. | `frontend/src/components/seo/JsonLd.jsx:20` (consumido desde `frontend/src/pages/public/ProductDetailPage.jsx:110-124` y `FaqPage.jsx`) | Un valor que contenga literalmente `</script><script>...` cierra el tag JSON-LD en el HTML (el parser HTML no distingue que está "dentro" del string JSON) e inyecta marcado arbitrario visible para **todo visitante público** de la ficha de producto o FAQ. Requiere ya tener rol admin/superadmin para sembrar el payload (no es explotable por un visitante anónimo), pero el impacto cae sobre el público, no sobre el propio admin. Mitigado parcialmente porque el CSP del build (`script-src 'self'`, sin `unsafe-inline`, ver `frontend/vite.config.js`) debería bloquear la *ejecución* de un `<script>` inyectado así en navegadores que respeten CSP — pero no bloquea inyección de HTML/marcado no-script (defacement, `style` inline permitido por `'unsafe-inline'` en `style-src`). |
| H-03 | MEDIO | ✅ Corregido | El CSV de `GET /quotes/export` no neutraliza "CSV/Formula Injection": `csvEscape` solo escapa comillas/comas/saltos de línea, no antepone `'` cuando la celda empieza por `= + - @`. | `backend/src/controllers/quotes.controller.js:333-339` (uso en `exportQuotes:341-392`) | `contact.name` / `contact.company` los rellena un visitante **público y no autenticado** vía `POST /quotes`. Un valor como `=HYPERLINK(...)` o `=cmd|'/C calc'!A1` queda intacto en el CSV; si un admin lo abre en Excel/Sheets, puede disparar una fórmula o un aviso que un usuario no técnico puede aceptar sin darse cuenta. Vector de ingeniería social contra el propio equipo interno, alimentado por entrada 100% pública. |
| H-04 | MEDIO | ✅ Corregido | No existen manejadores `process.on("unhandledRejection")` / `process.on("uncaughtException")`. | `backend/src/server.js` (archivo completo) | Todos los controladores actuales envuelven en `try/catch` y llaman a `next(error)`, así que hoy no hay una ruta obvia hacia un *unhandled rejection*. Pero es el único punto de la app que decide si el proceso muere limpio (log + `process.exit(1)` para que PM2 reinicie con contexto) o si Node lo deja `undefined`/crashea sin traza útil ante cualquier error futuro fuera del ciclo request/response (p. ej. un timer, un listener de Mongoose, una promesa suelta en un script). Es la única capa de robustez de "que revienta el proceso" que pide la Fase 1 y hoy no existe. |
| H-05 | MEDIO | ✅ Corregido | El script de QA crea usuarios `admin`/`asesor` con contraseñas predecibles hardcodeadas, apuntando a `QA_API_URL` (por defecto `localhost`) sin ninguna comprobación de entorno. | `backend/src/scripts/qaSprint5.js:64-73` | Si alguien ejecuta `node src/scripts/qaSprint5.js` con `QA_API_URL` apuntando (por error o a propósito) a un entorno real, crea automáticamente cuentas `admin.qa@naisad.com` / `asesor.qa@naisad.com` con contraseñas fijas y conocidas (`AdminQa123!`, `AsesorQa123!`) con rol de escritura sobre catálogo/cotizaciones. No es explotable de forma remota por un tercero, pero es una puerta de entrada operativa fácil de disparar sin querer. |
| H-06 | BAJO | ✅ Mitigado | Reordenamiento (`moveByDirection`) lee todos los hermanos, calcula el nuevo orden y guarda cada uno por separado sin ningún control de concurrencia (versión/lock). | `backend/src/utils/reorder.js:10-42` | Dos admins reordenando la misma categoría/lista casi al mismo tiempo pueden pisarse: ambos parten de la misma foto de `order` y el segundo `Promise.all` de guardados puede dejar valores duplicados o una actualización perdida. Solo se señala (explícitamente pedido "no sobre-ingeniar"); no es explotable por un atacante, es una condición de carrera normal de doble-clic/doble-pestaña. |
| H-07 | BAJO | ✅ Corregido | La conexión a Mongo no registra listeners (`connection.on("disconnected"/"error"/"reconnected")`) ni tiene lógica de reintento propia. | `backend/src/config/database.js:1-17` | El driver de MongoDB reintenta solo por debajo, así que no es una caída dura, pero hoy no queda ningún log si la base de datos se cae y se recupera en caliente — dificulta diagnosticar incidentes de disponibilidad en producción. |
| H-08 | BAJO | ✅ Corregido | Archivos muertos en el repo: `config/cloudinary.js` está vacío (Cloudinary ya fue removido como dependencia según docs/06-calidad) y `frontend/src/hooks/useApi.js` está vacío y sin ninguna referencia. | `backend/src/config/cloudinary.js`, `frontend/src/hooks/useApi.js` | Sin riesgo de seguridad; solo confusión/higiene (un archivo vacío con nombre de una integración de pago externo puede leerse como que "algo falta" en una auditoría futura). |
| H-09 | BAJO | ❌ No corregido (decisión del proyecto, ver §5) | `backend/.gitignore` ignora tanto `.env` como `.env.example` (línea 5). | `backend/.gitignore:5` | `.env.example` es una plantilla sin secretos reales pensada para versionarse y documentar qué variables hacen falta; al estar en `.gitignore` nunca llega al repo (confirmado: no aparece en `git ls-files` ni en el historial). No es una fuga de credenciales — los `.env` reales tampoco se han commiteado nunca — pero sí una fricción de onboarding/despliegue evitable. |
| H-10 | BAJO | ✅ Corregido | `listProductsQuery` está definido pero no se aplica en ninguna ruta (`GET /products`, `GET /products/all` no lo usan). | `backend/src/validators/catalog.validators.js:165-171` vs `backend/src/routes/products.routes.js:27,29` | Sin riesgo real: el controlador ya sanea `category/featured/tag/search/published` con `String()`, `escapeRegex` y `parseBoolean` antes de tocar Mongo. Es solo una inconsistencia con el patrón "validate → sanitize" que sí se sigue en el resto de rutas de escritura. |
| H-11 | Nota operativa (no es hallazgo de código) | ✅ Rotado | El `JWT_SECRET` en `backend/.env` local es una frase de ejemplo predecible (cumple el mínimo de 32 caracteres que exige `validateEnv.js`, pero no es aleatoria). | `backend/.env` (no versionado) | Sin acción de código posible — es un valor de configuración, no un defecto del programa. Se deja como recordatorio: rotar por un secreto generado aleatoriamente (`openssl rand -hex 32` o similar) antes de cualquier despliegue real, incluido staging. |

---

## 2. Mapeo completo ruta → método → roles

Verificado leyendo cada archivo de `backend/src/routes/*.routes.js` línea por línea (no se asumió por los docs). Coincide exactamente con lo documentado en `docs/06-calidad.md §6`.

### Salud
| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/health` | 🌐 Público |

### Autenticación
| Método | Ruta | Acceso | Rate limit |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | 🌐 Público | 5 / 15 min / IP |
| GET | `/api/auth/me` | 🔐 Todos los roles | — |

### Usuarios
| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/users/assignees` | 🔐 admin, superadmin |
| GET | `/api/users` | 🔐 superadmin |
| POST | `/api/users` | 🔐 superadmin |
| PUT | `/api/users/:id` | 🔐 superadmin |
| PATCH | `/api/users/:id/password` | 🔐 superadmin |
| PATCH | `/api/users/:id/active` | 🔐 superadmin |

### Cotizaciones
| Método | Ruta | Acceso | Rate limit |
| --- | --- | --- | --- |
| POST | `/api/quotes` | 🌐 Público | 3 / 10 min / IP |
| GET | `/api/quotes` | 🔐 Todos los roles | — |
| GET | `/api/quotes/stats` | 🔐 Todos los roles | — |
| GET | `/api/quotes/export` | 🔐 admin, superadmin | — |
| GET | `/api/quotes/:id/attachments/:index` | 🔐 Todos los roles | — |
| PATCH | `/api/quotes/:id/status` | 🔐 Todos los roles | — |
| POST | `/api/quotes/:id/notes` | 🔐 Todos los roles | — |
| PATCH | `/api/quotes/:id/assign` | 🔐 admin, superadmin | — |
| GET | `/api/quotes/:id` | 🔐 Todos los roles | — |

### Categorías / Productos / Servicios
| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/categories`, `/api/products`, `/api/products/slug/:slug`, `/api/services`, `/api/services/slug/:slug` | 🌐 Público |
| GET | `/api/{categories,products,services}/all` | 🔐 admin, superadmin |
| POST / PUT | `/api/{categories,products,services}` | 🔐 admin, superadmin |
| PATCH `.../order`, `.../active`, `.../publish`, `.../feature` | | 🔐 admin, superadmin |
| DELETE | `/api/products/:id`, `/api/services/:id` | 🔐 admin, superadmin |

### Archivos
| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/uploads` | 🔐 admin, superadmin |
| GET | `/uploads/images/*` (estático, fuera de `/api`) | 🌐 Público |

### CMS (contenido, proceso, FAQs, testimonios, contacto)
| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/content`, `/api/process-steps`, `/api/faqs`, `/api/testimonials`, `/api/contact-info` | 🌐 Público |
| GET | `/api/process-steps/all`, `/api/faqs/all`, `/api/testimonials/all` | 🔐 admin, superadmin |
| PUT | `/api/content/:key`, `/api/contact-info` | 🔐 admin, superadmin |
| POST / PUT / PATCH / DELETE | `/api/process-steps/...`, `/api/faqs/...`, `/api/testimonials/...` | 🔐 admin, superadmin |

### SEO técnico (fuera de `/api`, sin rate limit de API)
| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/sitemap.xml`, `/robots.txt` | 🌐 Público |

**No se encontró ningún endpoint de escritura sin `auth` + `authorize` correspondiente**, salvo el único caso intencional documentado (`POST /quotes`, público mitigado con rate limit 3/10min).

---

## 3. Lo que YA está bien (no tocar)

### Autenticación y sesión
- `JWT_SECRET` se valida al arranque (`config/validateEnv.js`): exige ≥32 caracteres y hace `process.exit(1)` si falta o es corta.
- El payload del JWT (`utils/jwt.js`) solo contiene `{ id, role }` — nada sensible.
- `middlewares/auth.js` **re-consulta el usuario en Mongo en cada request** (`User.findById`) y valida `user.active` — un usuario desactivado pierde acceso inmediatamente aunque su token siga vigente, no se confía solo en el payload.
- Expiración razonable (`JWT_EXPIRES_IN=8h` por defecto).
- Reglas de protección de usuarios (`controllers/users.controller.js`): no se puede degradar/desactivar al último superadmin activo, y nadie puede cambiar su propio rol ni desactivarse a sí mismo — verificado que ningún otro endpoint (asignación de cotizaciones, etc.) puentea estas reglas.

### Entradas y datos
- `express-mongo-sanitize` activo de forma global y compatible con Express 5 (`middlewares/sanitizeMongo.js`, evita el bug conocido de reasignar `req.query`).
- Todas las búsquedas por texto (`quoteFilters.js`, `products.controller.js`, `services.controller.js`, `content.controller.js`) escapan la entrada con `escapeRegex` antes de construir el `RegExp` — no hay ReDoS ni inyección de operadores Mongo vía regex.
- `isMongoId()` delante de absolutamente toda consulta por `:id` (usuarios, cotizaciones, categorías, productos, servicios, FAQs, testimonios, process-steps, contenido) + `CastError → 404` como red de seguridad en `errorHandler.js`.
- `express.json`/`urlencoded` limitados a 1 MB (`app.js:58-59`).
- Multer: imágenes 1 archivo/3 MB, adjuntos de cotización 3 archivos/5 MB, ambos con whitelist de extensión **y** mimetype; los adjuntos de cotización además verifican la firma binaria real del archivo (`quoteUpload.js: verifyUploadedFiles`) antes de aceptarlo. Ningún flujo permite subir SVG.
- `passwordHash` tiene `select:false` en el esquema **y** se elimina explícitamente en `toJSON` (`models/User.js`) — doble barrera. Se revisaron todos los `populate` de cotizaciones (`assignedTo`, `internalNotes.author`, `history.changedBy`) y ninguno trae más que `name email`.
- `nestMultipartBody.js` usa `qs` 6.15.3 para renidar el body de multipart; se probó explícitamente que las claves `__proto__[...]`/`constructor[prototype][...]` no contaminan `Object.prototype` con esa versión — sin riesgo de prototype pollution en el flujo de cotizaciones.

### Archivos
- Descarga de adjuntos de cotización: requiere sesión (`auth`), resuelve la ruta con `path.resolve` y verifica que quede dentro de `UPLOAD_DIR` antes de servir el archivo (`quotes.controller.js: downloadQuoteAttachment`) — path traversal cubierto. Nombres de archivo aleatorios (`crypto.randomBytes(16)`), nunca el nombre original del cliente.
- Imágenes de catálogo: `sharp` decodifica y **reescribe** el buffer completo (resize + strip de metadata por defecto, ya que no se llama `withMetadata()`) — esto neutraliza payloads embebidos en EXIF/ICC y actúa de facto como validador de contenido real (un archivo que no sea una imagen válida simplemente falla al decodificar y se rechaza), no solo una comprobación de extensión.

### Superficie HTTP
- Helmet activo con CSP explícita (`script-src 'self'`, sin `unsafe-inline` en scripts), `X-Powered-By` desactivado por partida doble (helmet + `app.disable`), CORS con origin exacto (`CLIENT_URL`, no wildcard).
- Frontend: CSP equivalente vía plugin de Vite en `build`/`preview` (meta tag), coherente con el CSP del API.
- Rate limits reales y verificados en código (no solo en docs): 300/15min global, 5/15min login, 3/10min cotizaciones.
- Morgan no registra `Authorization` ni body; `errorHandler.js` no filtra passwords/tokens en logs.

### Robustez
- Correo (`services/mail.service.js`): fallo de envío queda aislado con `.catch()` y no bloquea la creación de la cotización (fire-and-forget controlado); transporte con timeouts explícitos de 10s (`connectionTimeout`, `greetingTimeout`, `socketTimeout`) para no colgar el proceso si el SMTP no responde.
- Frontend: interceptor de 401 (`services/api.js`) distingue ruta de login vs. ruta protegida y no genera bucle (solo redirige si no está ya en `/admin/login`); `AuthContext` usa una bandera `cancelled` en el `useEffect` de restauración de sesión para evitar `setState` tras desmontar.
- `npm audit` en ambos proyectos: **0 vulnerabilidades** (verificado en esta pasada, no solo citado de docs).
- No se encontraron credenciales, URLs ni tokens hardcodeados fuera de variables de entorno (aparte de las contraseñas de prueba del script QA, ver H-05). Ningún `.env` real está ni ha estado nunca en el historial de git (verificado con `git ls-files` y `git log --diff-filter=A`).

---

## 4. Decisión del usuario

Ningún hallazgo de esta lista requiere romper alguna de las 5 restricciones absolutas (contratos de API, modelos/Mongo, estilos/UX, dependencias pesadas, estándares D-017/toasts/español) — todas las correcciones son internas a la implementación.

Aprobado (16/07/2026): corregir **todos** los hallazgos, de mayor a menor severidad, en lotes con verificación funcional completa entre cada uno (`npm run qa:sprint5`, 30/30) antes de avanzar al siguiente. Detalle de cada corrección en §5.

---

## 5. Registro de correcciones (Fase 2)

Verificación usada en los tres lotes: backend real (`node src/server.js`) contra MongoDB local, seguido de `npm run qa:sprint5` (script propio del Sprint 5, cubre login de los 3 roles, flujo completo de cotización con adjunto, bandeja/detalle/estado/nota/asignación, export CSV, 403 por rol, errores D-017, rate limit, CMS/contenido, reordenamiento y publicar/despublicar). Resultado exigido: **30/30** antes de cada commit.

### Lote 1 — ALTO

**H-01 · `trust proxy` configurable por entorno**
- Cambiado: `backend/src/app.js` — se agregó, antes de cualquier middleware, una lectura de `process.env.TRUST_PROXY`; si está definida, `app.set("trust proxy", ...)` (numérico si es un entero, string si no — soporta `"1"`, `"loopback"`, una IP, etc.). Si no está definida (caso actual de desarrollo local, sin proxy), el comportamiento no cambia: Express sigue sin confiar en `X-Forwarded-For`.
- Cambiado: `backend/.env.example` y `backend/.env` — se agregó `TRUST_PROXY=` (vacío) con comentario. **Acción pendiente para Sprint 6 (despliegue):** en producción, detrás de Nginx/reverse proxy, definir `TRUST_PROXY=1` (un salto confiable) en el `.env` real del servidor.
- Por qué no rompe nada: en desarrollo (`TRUST_PROXY` vacío) el `if` no se ejecuta — mismo comportamiento exacto que antes. Solo cambia algo el día que se despliegue detrás de un proxy y se configure la variable.
- Verificación manual: `curl http://127.0.0.1:5000/api/health` → 200; `npm run qa:sprint5` → 30/30 (incluye el check de rate limit 429 en `/quotes`, que sigue disparando igual).

### Lote 2 — MEDIO

**H-02 · Escape de `<` en JSON-LD**
- Cambiado: `frontend/src/components/seo/JsonLd.jsx` — se reemplazó `JSON.stringify(item)` por una función que además reemplaza `<` por `<` antes de inyectarlo en `dangerouslySetInnerHTML`. Sigue siendo JSON válido (un parser JSON decodifica `<` de vuelta a `<` sin ningún cambio de significado); lo único que cambia es que el HTML nunca puede contener la secuencia literal `</script`, así que ya no hay forma de cerrar el tag anticipadamente sin importar qué contenido admin-editable se inyecte.
- Por qué no rompe nada: no cambia la estructura del JSON-LD (Google/Schema.org lo siguen leyendo igual), no toca la API, no toca estilos.
- Verificación manual: `npm run build` en `frontend/` sin errores; abrir una ficha de producto en el navegador → "Ver código fuente" → el `<script type="application/ld+json">` sigue siendo JSON válido (se puede pegar en el [validador de datos estructurados de Google] o simplemente `JSON.parse` en la consola del navegador).

**H-03 · Neutralización de CSV/Formula Injection en la exportación de cotizaciones**
- Cambiado: `backend/src/controllers/quotes.controller.js` (`csvEscape`) — si una celda empieza por `= + - @` (o tab/retorno de carro), se le antepone un `'` antes de aplicar el escape de comillas/comas existente. Excel/Sheets tratan esa celda como texto literal en vez de intentar evaluarla como fórmula.
- Por qué no rompe nada: no cambia el contrato de la API (esto es un archivo CSV descargado, no una respuesta `{success,data,message}`), no cambia las columnas ni el orden; solo antepone un carácter a valores que ya eran "raros" (los que empiezan por esos símbolos).
- Verificación manual: `npm run qa:sprint5` incluye "Admin exporta CSV" (200 + `text/csv`) → sigue pasando; prueba adicional manual: crear una cotización pública con `contact.company = "=2+2"` y confirmar en el CSV exportado que la celda queda como `'=2+2` (texto), no como fórmula.

**H-04 · Manejadores globales de errores no controlados**
- Cambiado: `backend/src/server.js` — se agregaron `process.on("unhandledRejection", ...)` y `process.on("uncaughtException", ...)`, ambos con `console.error` del error y `process.exit(1)` (para que PM2/el gestor de procesos reinicie limpio, en vez de dejar el proceso en un estado indefinido).
- Por qué no rompe nada: hoy ningún flujo real dispara estos handlers (todos los controladores ya capturan sus errores); esto es una red de seguridad para errores futuros/inesperados, no cambia ningún comportamiento actual bajo operación normal.
- Verificación manual: `npm run qa:sprint5` → 30/30 (el servidor no se reinició durante la corrida); prueba adicional: `node -e "process.emit('unhandledRejection', new Error('prueba'))"` en un proceso aparte confirma el formato del log (no se ejecuta contra el server real para no tumbarlo innecesariamente).

**H-05 · Credenciales predecibles en el script de QA**
- Cambiado: `backend/src/scripts/qaSprint5.js` — (a) se agregó una comprobación al inicio de `main()` que aborta con un error explícito si `QA_API_URL` no apunta a `localhost`/`127.0.0.1` y no se definió `QA_ALLOW_REMOTE=true`; (b) las contraseñas de los usuarios QA ahora se toman de `QA_ADMIN_PASSWORD`/`QA_ASESOR_PASSWORD` si están definidas, o se generan aleatoriamente por corrida (`crypto.randomBytes`) y se imprimen en consola si no.
- Por qué no rompe nada: el valor por defecto de `QA_API_URL` sigue siendo `http://127.0.0.1:5000/api`, así que la comprobación pasa automáticamente en el uso normal (`npm run qa:sprint5` sin variables extra); el script sigue creando/usando los mismos usuarios QA con el mismo flujo.
- Verificación manual: `npm run qa:sprint5` → 30/30 sin definir ninguna variable nueva (comportamiento local intacto); prueba adicional: `QA_API_URL=https://naisad.produccion.example.com node src/scripts/qaSprint5.js` aborta inmediatamente con el mensaje de guarda, sin crear usuarios.

### Lote 3 — BAJO

**H-06 · Reordenamiento: ventana de carrera reducida (mitigado, no eliminado)**
- Cambiado: `backend/src/utils/reorder.js` (`moveByDirection`) — el `Promise.all` de N llamadas individuales a `sibling.save()` se reemplazó por un único `Model.bulkWrite([...])` con las operaciones `updateOne` de los elementos cuyo `order` cambió. Mismo resultado final, pero en una sola ida y vuelta a Mongo en vez de N concurrentes.
- Alcance explícito: esto **reduce** la ventana de carrera (de "N escrituras separadas" a "1 lote"), pero no la elimina por completo — hacerlo requeriría transacciones o un campo de versión optimista, que es más ingeniería de la que este botón "reordenar arriba/abajo" justifica (así lo pidió la auditoría original: "señalar, no sobre-ingeniar"). Se deja documentado como riesgo residual aceptado.
- Por qué no rompe nada: incluso comportamiento observable idéntico (mismo `order` final, mismo documento devuelto); es un cambio de implementación interna.
- Verificación manual: `npm run qa:sprint5` → incluye "Reordenar etapa de proceso" (down + up) → 200 en ambos.

**H-07 · Visibilidad de conexión Mongo**
- Cambiado: `backend/src/config/database.js` — se agregaron listeners `mongoose.connection.on("error"|"disconnected"|"reconnected", ...)` que solo hacen `console.error`/`console.log`. No se agregó lógica de reintento propia (el driver ya reintenta).
- Por qué no rompe nada: son listeners de solo-log, no cambian ningún flujo de conexión ni de negocio.
- Verificación manual: con el backend corriendo, `npm run qa:sprint5` → 30/30 (conexión estable); log de arranque sigue mostrando "MongoDB conectado".

**H-08 · Limpieza de archivos muertos**
- Eliminados: `backend/src/config/cloudinary.js` (vacío, Cloudinary ya no es dependencia) y `frontend/src/hooks/useApi.js` (vacío, sin ninguna importación en todo `frontend/src`, confirmado por búsqueda antes de borrar).
- Por qué no rompe nada: ambos archivos estaban vacíos y sin referencias (verificado con búsqueda de texto completo antes de tocar nada).
- Verificación manual: `npm run build` en `frontend/` sin errores de módulo faltante; backend arranca igual (`node src/server.js`).

**H-09 · `.env.example` — no corregido, se mantiene la decisión del proyecto**
- Se intentó destrabar `.env.example` de ambos `.gitignore` (quitando esa línea en `backend/.gitignore` y reduciendo el patrón `.env*` a `.env`/`.env.local`/`.env.*.local` en `frontend/.gitignore`). En ambos casos, mientras se trabajaba, los `.gitignore` volvieron a incluir explícitamente `.env.example` en la lista de ignorados.
- Se respeta esa señal como decisión del proyecto: **ningún `.env.example` se versiona**, ni en backend ni en frontend. No se vuelve a forzar el cambio.
- Impacto real: ninguno de seguridad (los `.env` reales con secretos ya estaban y siguen ignorados en ambos proyectos); el único efecto es que la plantilla de variables de entorno no queda en el repo — se documentan igual en `PROJECT_CONTEXT.md §14` y en este informe.
- Estado final: hallazgo reconocido, corrección descartada intencionalmente. Si en algún momento se quiere versionar la plantilla, es un cambio de una línea por proyecto.

**H-10 · Validación aplicada a las rutas de listado de productos**
- Cambiado: `backend/src/routes/products.routes.js` — se agregó `listProductsQuery` (ya existente, sin usar) + `validate` a `GET /` y `GET /all`.
- Verificado antes del cambio que ningún consumo real del frontend rompe con la nueva validación: `listPublicProductsRequest({ category, featured: true })` (público) y `listProductsAllRequest()` (admin, sin parámetros) — ambos dentro de lo que el validador acepta.
- Verificación manual: `npm run qa:sprint5` → incluye "Listar productos por categoría" (público) → 200; en el panel admin, `/admin/productos` sigue listando (sin querystring, todo opcional).

### H-11 — nota operativa (sin commit)

Se generó un nuevo `JWT_SECRET` aleatorio (`crypto.randomBytes`, 64 caracteres hex) y se actualizó **solo** en `backend/.env` local (no versionado, no se toca ningún archivo trackeado por git). Efecto colateral esperado y aceptado: invalida cualquier token JWT emitido antes del cambio — hay que iniciar sesión de nuevo en el panel tras reiniciar el backend. Recordatorio para producción: generar un secreto propio e independiente para ese entorno (no reutilizar el de desarrollo).
