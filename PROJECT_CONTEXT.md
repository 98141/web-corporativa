# PROJECT_CONTEXT — Industrias Naisad

## 1. Descripción del proyecto

Industrias Naisad contrató el desarrollo de un sitio web corporativo para presentar sus servicios de maquila y captar solicitudes de cotización.

La empresa fabrica productos para:

* Aseo del hogar.
* Cuidado de las prendas.
* Cuidado personal.
* Marcas privadas.

La empresa cuenta con una planta de producción de alta capacidad, procesos estandarizados, trazabilidad y controles orientados a garantizar la calidad.

## 2. Objetivo principal

El objetivo del sistema es presentar la empresa, sus capacidades, servicios, categorías de productos y proceso de maquila.

La conversión principal es lograr que los visitantes completen el formulario de solicitud de cotización ubicado en:

`/contacto#cotizacion`

## 3. Reglas de negocio

* El sitio no es un ecommerce.
* No existe carrito de compras.
* No se muestran precios.
* No se gestionan pagos en línea.
* No se administra stock comercial.
* El cliente puede utilizar una fórmula propia o seleccionar una fórmula estándar ofrecida por Naisad.
* Naisad no desarrolla fórmulas personalizadas dentro del flujo web.
* El contenido principal será administrable mediante un CMS propio.
* El formulario de cotización pertenece a la página de contacto.
* No se debe crear una ruta independiente para cotizaciones.

## 4. Roles del sistema

El panel administrativo manejará los siguientes roles:

* Superadmin.
* Administrador.
* Asesor comercial.

Los permisos específicos serán definidos e implementados en los sprints correspondientes.

## 5. Stack tecnológico actual

### Frontend

* React.
* Vite.
* React Router DOM.
* Axios.
* CSS puro.
* JavaScript.

### Backend

* Node.js.
* Express.
* MongoDB.
* Mongoose.
* JWT para autenticación.
* CommonJS.

## 6. Restricciones técnicas

* No utilizar Tailwind CSS.
* No utilizar styled-components.
* No utilizar librerías externas de interfaz gráfica.
* Utilizar componentes funcionales y hooks.
* Mantener un componente principal por archivo.
* Los textos visibles deben estar en español.
* Los nombres de variables, funciones, archivos técnicos y propiedades deben estar en inglés.
* No guardar credenciales ni datos sensibles directamente en el código.
* Utilizar variables de entorno.
* No cambiar las versiones instaladas salvo que exista un error técnico comprobado.
* No reconstruir funcionalidades terminadas en sprints anteriores.
* No agregar funcionalidades fuera del alcance del sprint actual.

## 7. Formato estándar de la API

Todas las respuestas controladas de la API deben utilizar esta estructura:

```json
{
  "success": true,
  "data": {},
  "message": "Mensaje descriptivo"
}
```

En caso de error:

```json
{
  "success": false,
  "data": null,
  "message": "Descripción del error"
}
```

## 8. Rutas públicas

* `/` — Inicio.
* `/nosotros` — Información institucional.
* `/soluciones` — Listado de soluciones y servicios.
* `/soluciones/:slug` — Detalle de una solución.
* `/productos` — Catálogo general.
* `/productos/:categoria` — Productos filtrados por categoría.
* `/producto/:slug` — Detalle de producto.
* `/proceso-de-maquila` — Explicación del proceso.
* `/contacto` — Información de contacto y formulario de cotización.
* `/preguntas-frecuentes` — Preguntas frecuentes.
* `/politica-de-privacidad` — Política de privacidad.
* `/terminos` — Términos y condiciones.

## 9. Rutas administrativas

* `/admin/login` — Inicio de sesión.
* `/admin` — Dashboard.
* `/admin/solicitudes` — Bandeja de cotizaciones (todos los roles).
* `/admin/solicitudes/:id` — Detalle / gestión de una solicitud.
* `/admin/usuarios` — CRUD usuarios (solo superadmin; Sprint 1).
* `/admin/*` — Resto de módulos en sprints siguientes.

Las rutas administrativas están protegidas (JWT + roles).

## 10. Identidad visual

El diseño debe comunicar:

* Capacidad industrial.
* Higiene.
* Orden.
* Tecnología.
* Calidad.
* Confianza.
* Trazabilidad.

El estilo debe ser corporativo, moderno, limpio y relacionado visualmente con ambientes industriales y de laboratorio.

### Colores principales

* Rojo principal: `#c8322b`.
* Rojo oscuro: `#8f1f1a`.
* Azul corporativo: `#1f2b4d`.
* Azul secundario: `#2e3f6e`.
* Fondo claro: `#f7f7f7`.
* Texto oscuro: `#1c1c1c`.

### Tipografías

* Títulos: Manrope.
* Texto general: Inter.

Los valores completos del sistema visual se encuentran en:

`client/src/styles/variables.css`

No deben colocarse colores, radios, sombras o espaciados arbitrarios dentro de los componentes cuando ya exista un token definido.

## 11. Logo

El logo principal está ubicado en:

`client/src/assets/logo_naisad.png`

Debe utilizarse sobre fondo blanco en el navbar.

Cuando aparezca sobre el footer azul, debe colocarse dentro de un contenedor blanco para conservar su legibilidad.

## 12. Estructura general del proyecto

```text
naisad-web/
├── client/
├── server/
├── PROJECT_CONTEXT.md
└── README.md
```

El frontend y backend funcionan como aplicaciones independientes.

## 13. Estado actual

* Sprint 0–2 cerrados (auth, usuarios, cotizaciones).
* Sprint 3 cerrado: catálogo completo (API + panel + páginas públicas productos/soluciones).
* Estructura real: `frontend/` + `backend/` (no `client/`/`server/`).
* No reconstruir lo ya entregado; no reinicializar React/Vite/Node/Express.
* Docs: `/docs` + este archivo. Siguiente: Sprint 4 (contenido institucional).

## 14. Variables de entorno previstas

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend

```env
PORT=5000
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
```

Las variables adicionales deberán agregarse únicamente cuando un sprint realmente las necesite.

## 15. Regla para los siguientes sprints

Cada sprint debe:

* Trabajar únicamente sobre el alcance solicitado.
* Respetar las decisiones de este documento.
* Reutilizar la infraestructura existente.
* No repetir ni reconstruir trabajos anteriores.
* No inventar requisitos de negocio.
* Informar claramente los archivos creados y modificados.
* Verificar criterios de aceptación antes de cerrar.
