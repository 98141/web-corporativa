# 07 — Despliegue

Sitio Web Corporativo — Industrias Naisad

## Variables de entorno (backend)

Además de MongoDB, JWT, `CLIENT_URL` / `PUBLIC_URL` y SMTP:

| Variable | Producción | Desarrollo |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Obligatoria | Opcional |
| `CLOUDINARY_API_KEY` | Obligatoria | Opcional |
| `CLOUDINARY_API_SECRET` | Obligatoria | Opcional |

Sin Cloudinary en desarrollo, las imágenes públicas se guardan en `backend/uploads/images` (aviso en consola). En producción el arranque falla si faltan las tres.

Los adjuntos de cotizaciones **no** usan Cloudinary.

## Migración de imágenes existentes

Tras configurar Cloudinary y con los archivos aún en disco:

```bash
cd backend
npm run migrate:cloudinary
```

El script sube cada referencia `/uploads/images/...` de Product, Category, Service, SiteContent, Testimonial y ProcessStep, actualiza la BD con la URL de entrega Cloudinary y deja un reporte migrados/fallidos/omitidos. Es **idempotente** (omite URLs ya de Cloudinary). **No** borra los archivos locales: verifique el sitio y limpie `uploads/images` a mano.

## CSP

Helmet y la CSP del frontend permiten `img-src https://res.cloudinary.com`.

## Checklist breve

1. Definir `CLOUDINARY_*` en el entorno de producción.
2. Desplegar API + frontend.
3. Ejecutar `npm run migrate:cloudinary` si hay imágenes locales previas.
4. Verificar catálogo, galería y panel de uploads.
5. Confirmar que la descarga autenticada de adjuntos de cotización sigue operativa.
