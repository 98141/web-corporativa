import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo, { truncateMeta, resolveOgImage } from "../../components/seo/Seo";
import JsonLd from "../../components/seo/JsonLd";
import CatalogMedia, { ProductCard } from "../../components/catalog/CatalogMedia";
import {
  CatalogEmpty,
  CatalogError,
  CatalogSkeleton,
} from "../../components/catalog/CatalogStates";
import { getErrorMessage } from "../../services/api";
import {
  getPublicProductBySlugRequest,
  listPublicProductsRequest,
} from "../../services/catalog.public.service";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./catalogPublic.css";
import "../../components/catalog/CatalogMedia.css";
import "../../components/catalog/CatalogStates.css";

function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const images = useMemo(
    () => (Array.isArray(product?.images) ? product.images.filter(Boolean) : []),
    [product]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);

    try {
      const response = await getPublicProductBySlugRequest(slug);
      const item = response.data;
      setProduct(item);
      setActiveImage(0);

      if (item?.category?.slug) {
        const relatedResponse = await listPublicProductsRequest({
          category: item.category.slug,
        });
        setRelated(
          (relatedResponse.data || [])
            .filter((entry) => entry.slug !== item.slug)
            .slice(0, 3)
        );
      } else {
        setRelated([]);
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setNotFound(true);
        setProduct(null);
      } else {
        setError(getErrorMessage(err, "No fue posible cargar el producto"));
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (!loading && notFound) {
    return (
      <div className="catalog-page">
        <Seo
          title="Producto no encontrado"
          path={`/producto/${slug}`}
          noIndex
        />
        <section className="catalog-page__hero">
          <div className="container">
            <h1>Producto no disponible</h1>
            <p>Este producto no existe o aún no está publicado.</p>
          </div>
        </section>
        <section className="catalog-page__section">
          <div className="container">
            <CatalogEmpty>
              <p>
                <Link to="/productos">Volver al catálogo</Link>
              </p>
            </CatalogEmpty>
          </div>
        </section>
      </div>
    );
  }

  const seoTitle = product?.seo?.title || product?.name;
  const seoDescription = truncateMeta(
    product?.seo?.description ||
      product?.shortDesc ||
      "Ficha de producto de maquila Industrias Naisad."
  );
  const primaryImage = images[0] || product?.image || "";

  const productJsonLd =
    product && !loading && !error
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: seoDescription,
          image: primaryImage ? resolveOgImage(primaryImage) : undefined,
          brand: {
            "@type": "Brand",
            name: "Industrias Naisad",
          },
          category: product.category?.name || undefined,
        }
      : null;

  if (productJsonLd) {
    Object.keys(productJsonLd).forEach((key) => {
      if (productJsonLd[key] === undefined) {
        delete productJsonLd[key];
      }
    });
  }

  return (
    <div className="catalog-page">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={`/producto/${slug}`}
        image={primaryImage}
        type="product"
      />
      <JsonLd id="product" data={productJsonLd} />

      <section className="product-detail">
        <div className="container">
          {loading ? <CatalogSkeleton cards={2} className="catalog-page__grid--2" /> : null}
          {!loading && error ? (
            <CatalogError message={error} onRetry={load} />
          ) : null}

          {!loading && !error && product ? (
            <>
              <div className="product-detail__layout">
                <div className="product-detail__gallery">
                  <CatalogMedia
                    src={images[activeImage] || images[0] || ""}
                    alt={product.name}
                    ratio="1/1"
                    loading="eager"
                    fetchPriority="high"
                  />
                  {images.length > 1 ? (
                    <div className="product-detail__thumbs">
                      {images.map((image, index) => (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          className={`product-detail__thumb ${
                            index === activeImage ? "is-active" : ""
                          }`}
                          onClick={() => setActiveImage(index)}
                          aria-label={`Ver imagen ${index + 1} de ${product.name}`}
                        >
                          <img
                            src={resolveMediaUrl(toThumbPath(image) || image)}
                            alt={`${product.name} — imagen ${index + 1}`}
                            width={96}
                            height={96}
                            loading="lazy"
                            decoding="async"
                            onError={(event) => {
                              event.currentTarget.src = resolveMediaUrl(image);
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="product-detail__content">
                  <nav className="catalog-page__breadcrumb" aria-label="Miga de pan">
                    <Link to="/productos">Productos</Link>
                    <span>/</span>
                    {product.category?.slug ? (
                      <Link to={`/productos/${product.category.slug}`}>
                        {product.category.name}
                      </Link>
                    ) : (
                      <span>{product.category?.name || "Categoría"}</span>
                    )}
                    <span>/</span>
                    <span>{product.name}</span>
                  </nav>

                  <h1>{product.name}</h1>
                  {product.shortDesc ? (
                    <p className="product-detail__lead">{product.shortDesc}</p>
                  ) : null}

                  {(product.tags || []).length ? (
                    <div className="catalog-chips">
                      {product.tags.map((tag) => (
                        <span key={tag} className="catalog-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {product.fullDesc ? (
                    <div className="product-detail__block">
                      <h2>Descripción</h2>
                      <p>{product.fullDesc}</p>
                    </div>
                  ) : null}

                  {(product.benefits || []).length ? (
                    <div className="product-detail__block">
                      <h2>Beneficios</h2>
                      <ul className="product-detail__checks">
                        {product.benefits.map((item) => (
                          <li key={item}>
                            <span aria-hidden="true">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {(product.applications || []).length ? (
                    <div className="product-detail__block">
                      <h2>Aplicaciones</h2>
                      <ul className="product-detail__checks">
                        {product.applications.map((item) => (
                          <li key={item}>
                            <span aria-hidden="true">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {(product.presentations || []).length ? (
                    <div className="product-detail__block">
                      <h2>Presentaciones disponibles</h2>
                      <div className="catalog-chips">
                        {product.presentations.map((item) => (
                          <span key={item} className="catalog-chip">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {(product.customizationOptions || []).length ? (
                    <div className="product-detail__block">
                      <h2>Opciones de personalización</h2>
                      <ul className="product-detail__checks">
                        {product.customizationOptions.map((item) => (
                          <li key={item}>
                            <span aria-hidden="true">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="product-detail__cta">
                    <Button
                      size="lg"
                      to={`/contacto?producto=${encodeURIComponent(product.slug)}#cotizacion`}
                    >
                      Solicitar desarrollo de este producto
                    </Button>
                  </div>
                </div>
              </div>

              {related.length ? (
                <div className="product-detail__related">
                  <div className="catalog-page__section-head">
                    <h2>Otros productos de esta categoría</h2>
                  </div>
                  <div className="catalog-page__grid">
                    {related.map((item) => (
                      <ProductCard key={item._id} product={item} />
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default ProductDetailPage;
