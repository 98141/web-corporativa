# 07 — Despliegue

Sitio Web Corporativo — Industrias Naisad

## Variables de entorno (backend)

Además de MongoDB, JWT, `CLIENT_URL` / `PUBLIC_URL` y SMTP:

| Variable | Producción | Desarrollo |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Obligatoria | Opcional |
| `CLOUDINARY_API_KEY` | Obligatoria | Opcional |
| `CLOUDINARY_API_SECRET` | Obligatoria | Opcional |
| `CLAMAV_ENABLED` | Opcional (`true` para activar) | Opcional |
| `CLAMAV_HOST` | Host de `clamd` (default `127.0.0.1`) | Opcional |
| `CLAMAV_PORT` | Puerto de `clamd` (default `3310`) | Opcional |

Sin Cloudinary en desarrollo, las imágenes públicas se guardan en `backend/uploads/images` (aviso en consola). En producción el arranque falla si faltan las tres.

Los adjuntos de cotizaciones **no** usan Cloudinary.

El respaldo de producción debe incluir tanto MongoDB como
`backend/uploads/quotes`; restaurar solo la base de datos dejaría referencias
a adjuntos inexistentes.

## Antivirus opcional para adjuntos

Con `CLAMAV_ENABLED=true`, cada adjunto se envía a `clamd` mediante el protocolo `INSTREAM` antes de guardarse. Un resultado infectado responde 400 y no persiste el archivo. Si ClamAV está habilitado pero no responde, la carga falla de forma segura con 503.

ClamAV requiere aproximadamente **1 GB de RAM** para cargar y actualizar sus firmas; reservar memoria adicional para Node, MongoDB y el sistema operativo. En VPS pequeños puede mantenerse desactivado y apoyarse en magic bytes, límites de tamaño y re-codificación de imágenes, o ejecutar `clamd` en un servicio separado.

## Migración de imágenes existentes

Tras configurar Cloudinary y con los archivos aún en disco:

```bash
cd backend
npm run migrate:cloudinary
```

El script sube cada referencia `/uploads/images/...` de Product, Category, Service, SiteContent, Testimonial, ProcessStep y AboutSection, actualiza la BD con la URL de entrega Cloudinary y deja un reporte migrados/fallidos/omitidos. Es **idempotente** (omite URLs ya de Cloudinary). **No** borra los archivos locales: verifique el sitio y limpie `uploads/images` a mano.

## CSP

Helmet y la CSP del frontend permiten `img-src https://res.cloudinary.com`.

## Checklist breve

1. Definir `CLOUDINARY_*` en el entorno de producción.
2. Desplegar API + frontend.
3. Ejecutar `npm run migrate:cloudinary` si hay imágenes locales previas.
4. Verificar catálogo, galería y panel de uploads.
5. Confirmar que la descarga autenticada de adjuntos de cotización sigue operativa.
6. Si se activa ClamAV, verificar conectividad a `clamd` y memoria disponible.
7. Incluir `backend/uploads/quotes` en la política de copias de seguridad.
