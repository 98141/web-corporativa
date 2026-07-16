import { Link } from "react-router-dom";
import logoNaisad from "../../../assets/logo_naisad.png";
import { CONTACT_PLACEHOLDERS } from "../../../constants/contact";
import "./Footer.css";

const FOOTER_LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/soluciones", label: "Soluciones" },
  { to: "/productos", label: "Productos" },
  { to: "/proceso-de-maquila", label: "Proceso de maquila" },
  { to: "/contacto#cotizacion", label: "Solicitar cotización" },
  { to: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { to: "/politica-de-privacidad", label: "Política de privacidad" },
  { to: "/terminos", label: "Términos" },
];

function Footer() {
  return (
    <footer className="public-footer">
      <div className="public-footer__inner container">
        <div className="public-footer__col">
          <div className="public-footer__logo-card">
            <img src={logoNaisad} alt="Industrias Naisad" />
          </div>
          <p className="public-footer__slogan">Cuida tu hogar</p>
          <p className="public-footer__desc">
            Fabrica con calidad industrial para aseo del hogar, cuidado de
            prendas, cuidado personal y marcas privadas.
          </p>
        </div>

        <div className="public-footer__col">
          <h2>Enlaces rápidos</h2>
          <ul>
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="public-footer__col">
          <h2>Contacto</h2>
          <ul>
            <li>{CONTACT_PLACEHOLDERS.phone}</li>
            <li>{CONTACT_PLACEHOLDERS.email}</li>
            <li>{CONTACT_PLACEHOLDERS.address}</li>
            <li>{CONTACT_PLACEHOLDERS.hours}</li>
          </ul>
        </div>
      </div>

      <div className="public-footer__legal">
        <p>© 2026 NAISAD. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
