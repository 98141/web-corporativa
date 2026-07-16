01 — Especificación del Proyecto

Sitio Web Corporativo — Industrias Naisad


Versión: 1.1 · Fecha: 15/07/2026 · Estado: aprobada
Cambios v1.1: se elimina desarrollo de fórmulas; formulario de cotización integrado en /contacto; tokens de diseño aprobados.




1. Resumen

Sitio web corporativo y comercial para Industrias Naisad, empresa de maquila que fabrica productos de aseo del hogar, cuidado de la ropa y cuidado personal para marcas privadas. El sitio presenta la capacidad de la planta, explica el proceso de maquila y convierte visitantes en solicitudes de cotización, gestionadas desde un panel administrativo propio (CMS).

No es un ecommerce: no existe carrito, precios fijos, stock ni pagos en línea. La conversión principal es la solicitud de cotización.

Naisad no desarrolla fórmulas: el cliente trae su fórmula propia o utiliza una fórmula estándar del catálogo de Naisad.

2. Propuesta de valor


En Industrias Naisad fabricamos productos de aseo para el hogar, cuidado de prendas y cuidado personal para marcas privadas. Contamos con infraestructura, personal especializado y procesos estandarizados que nos permiten acompañar a cada cliente desde la definición del producto hasta la fabricación, el envasado y el etiquetado con su marca.



Pilares: fabricación para marcas privadas · capacidad industrial escalable · calidad y trazabilidad · acompañamiento integral (presentación y empaque) · innovación y sostenibilidad.

3. Productos vs. Servicios

ProductosServicios (Soluciones)Qué sonLo que la planta puede fabricarLo que Naisad hace por el clienteEjemplosLimpiapisos, detergentes, shampúMaquila, marca privada, envasado y etiquetado, personalización, asesoríaColecciónProduct (con Category)ServiceCTA"Solicitar desarrollo de este producto""Solicitar asesoría"

Categorías: Cuidado del hogar · Cuidado de la ropa · Cuidado personal.

4. Navegación y rutas

Navbar: Inicio · Nosotros · Soluciones · Productos · Proceso de maquila · Contacto · [Botón] Solicitar cotización → /contacto#cotizacion

/                      Inicio
/nosotros              Institucional (historia, misión, visión, valores, infraestructura, galería)
/soluciones            Listado de servicios
/soluciones/:slug      Detalle de servicio
/productos             Catálogo general
/productos/:categoria  Filtrado por categoría
/producto/:slug        Ficha de producto
/proceso-de-maquila    Proceso paso a paso
/contacto              Datos de contacto + formulario de cotización (#cotizacion)
/preguntas-frecuentes
/politica-de-privacidad
/terminos
/admin/*               Panel administrativo (protegido)

No existen páginas independientes para Valores ni Galería (integradas en Nosotros) ni para Cotización (integrada en Contacto).

5. Flujo principal del visitante

Visitante llega → conoce capacidad de Naisad → explora categoría →
ve productos que puede mandar a fabricar → entiende el proceso de maquila →
diligencia el formulario de cotización en /contacto#cotizacion →
la solicitud entra al panel admin → un asesor comercial hace seguimiento

Desde una ficha de producto, el CTA lleva al formulario con el producto preseleccionado (/contacto#cotizacion?producto=slug).

6. Formulario de cotización

Contacto: nombre, empresa/marca, correo, teléfono, ciudad, país.
Proyecto: categoría, producto de interés (opcional), origen de la fórmula (propia o estándar de Naisad), cantidad estimada, presentación, tipo de envase, ¿tiene diseño de marca?, fecha estimada de lanzamiento, descripción, adjuntos opcionales.
Consentimientos: tratamiento de datos y política de privacidad (obligatorios).

Estados: nueva → contactada → en análisis → cotización enviada → en negociación → aprobada. Desde cualquier estado activo puede terminar en rechazada o cerrada/cancelada. Aprobada, rechazada y cerrada son estados terminales.

7. Panel administrativo (CMS)

Roles: superadministrador (todo) · administrador (contenido y solicitudes) · asesor comercial (solo solicitudes).

Módulos: dashboard · institucional · inicio · categorías · productos · servicios · proceso de maquila · solicitudes (filtros, estados, notas internas, exportación CSV/Excel) · FAQs · testimonios · contacto · usuarios (solo superadmin).

Regla de oro: el contenido (textos, imágenes, orden) es administrable; la estructura (layout, componentes, seguridad, validaciones) es código. El admin no puede romper el diseño.

8. Requisitos transversales de UX (obligatorios desde Sprint 0)


LoadingOverlay global: pantalla completa con logo de Naisad animado, en cambios de ruta y peticiones a la API.
Toasts visibles: confirmaciones grandes centradas arriba ("Guardado correctamente"); los errores requieren cierre manual.
Responsive móvil-primero, accesibilidad básica (focus visible, aria), SEO básico por página.


9. Identidad visual


Logo rojo #c8322b, eslogan "Cuida tu hogar".
Paleta: rojo primario + navy #1f2b4d + neutros. Tokens completos en client/src/styles/variables.css (fuente de verdad).
Tipografía: Manrope (títulos) + Inter (cuerpo), Google Fonts.
Estilo: corporativo, industrial, moderno, limpio; secciones amplias; sensación de laboratorio, higiene, capacidad y confianza.


10. Alcance

Fase 1 (este proyecto): sitio público completo, catálogo administrable, CMS, formulario y gestión de cotizaciones, roles, SEO básico, responsive, correo de notificación, botón WhatsApp, páginas legales, despliegue y capacitación de ciberseguridad.

Fase 2 (futuro, fuera de alcance): blog, casos de éxito, portal privado de clientes, seguimiento de órdenes, integración CRM, automatizaciones de correo, analítica avanzada.

11. Stack

React 18 + Vite + React Router v6 (CSS puro con variables) · Node.js + Express · MongoDB + Mongoose · JWT · Nodemailer · Multer.