import { useCallback, useEffect, useState } from "react";
import Button from "../../components/common/Button/Button";
import Card from "../../components/common/Card/Card";
import Seo from "../../components/seo/Seo";
import RichText from "../../components/content/RichText";
import Lightbox from "../../components/content/Lightbox";
import CatalogMedia from "../../components/catalog/CatalogMedia";
import { listContentRequest } from "../../services/content.service";
import {
  collectGalleryImages,
  readContentImage,
  readContentValue,
} from "../../utils/content";
import { resolveMediaUrl, toThumbPath } from "../../utils/mediaUrl";
import "./AboutPage.css";
import "./publicPages.css";
import "../../components/catalog/CatalogMedia.css";

function AboutPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxSrc, setLightboxSrc] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listContentRequest("nosotros.", {
        skipLoading: true,
      });
      setContent(response.data || {});
    } catch {
      setContent({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const gallery = collectGalleryImages(content, "nosotros.galeria.");
  const infraImage = gallery[0] || readContentImage(content, "home.infra.image");
  const qualityImage = gallery[1] || gallery[0] || "";

  return (
    <div className="about-page">
      <Seo
        title="Nosotros"
        description="Conoce la historia, misión y capacidad industrial de Industrias Naisad para maquila de marcas privadas."
        path="/nosotros"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Nosotros</h1>
          <p>
            Capacidad industrial, procesos de higiene y tecnología al servicio de
            tu marca privada.
          </p>
        </div>
      </section>

      <section className="public-page__section">
        <div className="container about-page__intro">
          {loading ? (
            <div className="public-page__skel" aria-hidden="true">
              <div className="public-page__skel-line public-page__skel-line--title" />
              <div className="public-page__skel-line" />
              <div className="public-page__skel-line" />
            </div>
          ) : (
            <RichText html={readContentValue(content, "nosotros.intro")} />
          )}
        </div>
      </section>

      <section className="public-page__section public-page__section--muted">
        <div className="container">
          <header className="public-page__section-head">
            <h2>Nuestra historia</h2>
          </header>
          {loading ? (
            <div className="public-page__skel" aria-hidden="true">
              <div className="public-page__skel-line" />
              <div className="public-page__skel-line" />
            </div>
          ) : (
            <RichText html={readContentValue(content, "nosotros.historia")} />
          )}
        </div>
      </section>

      <section className="public-page__section">
        <div className="container">
          <header className="public-page__section-head">
            <h2>Misión, visión y valores</h2>
          </header>
          {loading ? (
            <div className="about-page__cards about-page__cards--skel" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="public-page__skel-line public-page__skel-line--title" />
              ))}
            </div>
          ) : (
            <div className="about-page__cards">
              <Card className="about-page__card">
                <h3>Misión</h3>
                <RichText html={readContentValue(content, "nosotros.mision")} />
              </Card>
              <Card className="about-page__card">
                <h3>Visión</h3>
                <RichText html={readContentValue(content, "nosotros.vision")} />
              </Card>
              <Card className="about-page__card">
                <h3>Valores</h3>
                <RichText html={readContentValue(content, "nosotros.valores")} />
              </Card>
            </div>
          )}
        </div>
      </section>

      <section className="public-page__section public-page__section--muted">
        <div className="container about-page__split-stack">
          <div className="about-page__split about-page__split--image-left">
            <CatalogMedia
              className="about-page__split-media"
              src={infraImage}
              alt="Infraestructura Naisad"
              ratio="4/3"
              preferThumb
            />
            <div className="about-page__split-copy">
              <h2>Infraestructura</h2>
              {loading ? (
                <div className="public-page__skel" aria-hidden="true">
                  <div className="public-page__skel-line" />
                  <div className="public-page__skel-line" />
                </div>
              ) : (
                <RichText html={readContentValue(content, "nosotros.infraestructura")} />
              )}
            </div>
          </div>

          <div className="about-page__split about-page__split--image-right">
            <div className="about-page__split-copy">
              <h2>Calidad</h2>
              {loading ? (
                <div className="public-page__skel" aria-hidden="true">
                  <div className="public-page__skel-line" />
                  <div className="public-page__skel-line" />
                </div>
              ) : (
                <RichText html={readContentValue(content, "nosotros.calidad")} />
              )}
            </div>
            <CatalogMedia
              className="about-page__split-media"
              src={qualityImage}
              alt="Calidad Naisad"
              ratio="4/3"
              preferThumb
            />
          </div>
        </div>
      </section>

      {loading || gallery.length > 0 ? (
        <section className="public-page__section">
          <div className="container">
            <header className="public-page__section-head">
              <h2>Galería</h2>
              <p>Instalaciones, procesos y capacidad de nuestra planta.</p>
            </header>

            {loading ? (
              <div className="about-page__gallery about-page__gallery--skel" aria-hidden="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="about-page__gallery-skel" />
                ))}
              </div>
            ) : (
              <div className="about-page__gallery">
                  {gallery.map((image, index) => {
                  const thumb = resolveMediaUrl(toThumbPath(image));
                  return (
                    <button
                      key={image}
                      type="button"
                      className="about-page__gallery-item"
                      onClick={() => setLightboxSrc(image)}
                      aria-label={`Ampliar imagen ${index + 1} de la galería`}
                    >
                      <img
                        src={thumb}
                        alt={`Galería Industrias Naisad — imagen ${index + 1}`}
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                          event.currentTarget.src = resolveMediaUrl(image);
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : null}

      <section className="public-page__cta">
        <div className="container public-page__cta-inner">
          <h2>¿Quieres fabricar con tu marca?</h2>
          <p>
            Cuéntanos tu proyecto y un asesor comercial te orientará en el
            siguiente paso.
          </p>
          <Button size="lg" to="/contacto#cotizacion">
            Solicitar cotización
          </Button>
        </div>
      </section>

      {lightboxSrc ? (
        <Lightbox
          src={lightboxSrc}
          alt="Galería Industrias Naisad — imagen ampliada"
          onClose={() => setLightboxSrc("")}
        />
      ) : null}
    </div>
  );
}

export default AboutPage;
