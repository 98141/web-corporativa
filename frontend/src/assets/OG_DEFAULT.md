# Open Graph — imagen por defecto

**Estado:** pendiente de asset.

Colocar aquí un archivo:

```
frontend/src/assets/og-default.jpg
```

Recomendado: **1200×630 px**, marca Naisad (planta / producto / logo sobre fondo navy).

Cuando exista el archivo, actualizar `frontend/src/components/seo/seoDefaults.js`:

```js
import ogDefault from "../../assets/og-default.jpg";
export const OG_DEFAULT_IMAGE = ogDefault;
```

Hasta entonces el fallback es `logo_naisad.png`.
