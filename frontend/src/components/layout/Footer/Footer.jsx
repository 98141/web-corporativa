import { Link } from "react-router-dom";
import logoNaisad from "../../../assets/logo_naisad_nav.webp";
import { usePublicSite } from "../../../context/PublicSiteContext";
import "./Footer.css";

const FOOTER_LINKS = [
  { to: "/contacto#cotizacion", label: "Solicitar cotización" },
  { to: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { to: "/testimonios", label: "Testimonios" },
  { to: "/politica-de-privacidad", label: "Política de privacidad" },
  { to: "/terminos", label: "Términos" },
];

function Footer() {
  const { contactInfo, footerTagline } = usePublicSite();
  const phoneHref = contactInfo?.phone
    ? `tel:${String(contactInfo.phone).replace(/[^\d+]/g, "")}`
    : null;

  return (
    <footer className="public-footer">
      <div className="public-footer__inner container">
        <div className="public-footer__col public-footer__col--brand">
          <div className="public-footer__logo-card">
            <img
              src={logoNaisad}
              alt="Industrias Naisad"
              width={160}
              height={48}
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className="public-footer__slogan">{footerTagline}</p>
          <p className="public-footer__desc">
            Fabrica con calidad industrial para aseo del hogar, cuidado de
            prendas, cuidado personal y marcas privadas.
          </p>
        </div>

        <div className="public-footer__col public-footer__col--links">
          <h2>Enlaces rápidos</h2>
          <ul>
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="public-footer__col public-footer__col--contact">
          <h2>Contacto</h2>
          <ul>
            {contactInfo?.phone ? (
              <li>
                {phoneHref ? (
                  <a href={phoneHref}>{contactInfo.phone}</a>
                ) : (
                  contactInfo.phone
                )}
              </li>
            ) : null}
            {contactInfo?.email ? (
              <li>
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              </li>
            ) : null}
            {contactInfo?.address ? <li>{contactInfo.address}</li> : null}
            {contactInfo?.hours ? <li>{contactInfo.hours}</li> : null}
          </ul>
        </div>
      </div>

      <div className="public-footer__legal">
        <p className="public-footer__copyright">
          © 2026 NAISAD. Todos los derechos reservados.
        </p>
        <p className="public-footer__credits">
          Diseño y desarrollo:{" "}
          <a
            href="https://armandomora.com.co/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Armando Mora
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
