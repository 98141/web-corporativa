import QuoteForm from "../../components/QuoteForm/QuoteForm";
import Seo from "../../components/seo/Seo";
import { usePublicSite } from "../../context/PublicSiteContext";
import "./ContactPage.css";
import "./publicPages.css";

function SocialIcon({ network }) {
  switch (network) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M14 8h2.5V5.5H14c-2.2 0-3.5 1.3-3.5 3.6V12H8v3h2.5v8H14v-8h3l.5-3H14V9.2C14 8.5 14.2 8 14 8z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zm8 2H8a3 3 0 00-3 3v8a3 3 0 003 3h8a3 3 0 003-3V8a3 3 0 00-3-3zm-4 3.5A4.5 4.5 0 1111.5 17 4.5 4.5 0 0112 8.5zm0 2A2.5 2.5 0 1014.5 13 2.5 2.5 0 0012 10.5zm4.6-3.1a1 1 0 11-1-1 1 1 0 011 1z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M6 9H3v12h3V9zm1.5-4.5A1.8 1.8 0 116.8 6 1.8 1.8 0 015.5 4.5zM9 9h3v1.7h.1c.4-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.2 3.9 5V21h-3v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21H9V9z"
          />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M14 4c.5 1.8 1.6 3.1 3.5 3.6V11c-1.3 0-2.5-.4-3.5-1.1v5.8a5.2 5.2 0 11-2.4-4.4V9.7a7.8 7.8 0 007.4 4.1V11c-.8 0-1.5-.1-2.1-.3V4H14z"
          />
        </svg>
      );
    default:
      return null;
  }
}

function ContactPage() {
  const { contactInfo, loading, whatsappHref } = usePublicSite();
  const social = contactInfo?.socialLinks || {};
  const lat = contactInfo?.mapCoords?.lat;
  const lng = contactInfo?.mapCoords?.lng;
  const hasMap = Number.isFinite(lat) && Number.isFinite(lng);

  const socialEntries = [
    { key: "facebook", label: "Facebook", url: social.facebook },
    { key: "instagram", label: "Instagram", url: social.instagram },
    { key: "linkedin", label: "LinkedIn", url: social.linkedin },
    { key: "tiktok", label: "TikTok", url: social.tiktok },
  ].filter((item) => item.url);

  return (
    <div className="contact-page">
      <Seo
        title="Contacto"
        description="Habla con Industrias Naisad y solicita cotización de maquila para tu marca."
        path="/contacto"
      />

      <section className="public-page__hero public-page__hero--short">
        <div className="container">
          <h1>Contacto</h1>
          <p>Estamos listos para acompañarte en tu proyecto de maquila.</p>
        </div>
      </section>

      <section className="contact-page__main">
        <div className="container contact-page__grid">
          <div className="contact-page__info-sticky">
            <details className="contact-page__info" open>
              <summary className="contact-page__info-summary">
                <h2 id="contact-info-title">Información de contacto</h2>
                <span className="contact-page__info-chevron" aria-hidden="true">
                  ▾
                </span>
              </summary>

              <div className="contact-page__info-body">
                {loading ? (
                  <div className="public-page__skel" aria-hidden="true">
                    <div className="public-page__skel-line" />
                    <div className="public-page__skel-line" />
                    <div className="public-page__skel-line" />
                    <div className="public-page__skel-line public-page__skel-line--short" />
                  </div>
                ) : (
                  <>
                    <ul className="contact-page__list">
                      {contactInfo?.phone ? (
                        <li>
                          <strong>Teléfono</strong>
                          <a href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}>
                            {contactInfo.phone}
                          </a>
                        </li>
                      ) : null}
                      {contactInfo?.whatsapp ? (
                        <li>
                          <strong>WhatsApp</strong>
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noreferrer"
                            className="contact-page__whatsapp"
                          >
                            {contactInfo.whatsapp}
                          </a>
                        </li>
                      ) : null}
                      {contactInfo?.email ? (
                        <li>
                          <strong>Correo</strong>
                          <a href={`mailto:${contactInfo.email}`}>
                            {contactInfo.email}
                          </a>
                        </li>
                      ) : null}
                      {contactInfo?.address ? (
                        <li>
                          <strong>Dirección</strong>
                          <span>{contactInfo.address}</span>
                        </li>
                      ) : null}
                      {contactInfo?.hours ? (
                        <li>
                          <strong>Horarios</strong>
                          <span>{contactInfo.hours}</span>
                        </li>
                      ) : null}
                    </ul>

                    {socialEntries.length > 0 ? (
                      <div className="contact-page__social">
                        <strong>Redes sociales</strong>
                        <ul>
                          {socialEntries.map((item) => (
                            <li key={item.key}>
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={item.label}
                              >
                                <SocialIcon network={item.key} />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {hasMap ? (
                      <div className="contact-page__map">
                        <iframe
                          title="Ubicación de Industrias Naisad"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          src={`https://maps.google.com/maps?q=${lat},${lng}&hl=es&z=15&output=embed`}
                          allowFullScreen
                        />
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </details>
          </div>

          <section
            id="cotizacion"
            className="contact-page__quote"
            aria-labelledby="quote-title"
          >
            <h2 id="quote-title">Solicita tu cotización</h2>
            <p className="contact-page__quote-lead">
              Completa el formulario y un asesor comercial te contactará para
              continuar con tu proyecto.
            </p>
            <QuoteForm />
          </section>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
