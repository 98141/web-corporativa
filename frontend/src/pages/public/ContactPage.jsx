import { CONTACT_PLACEHOLDERS } from "../../constants/contact";
import QuoteForm from "../../components/QuoteForm/QuoteForm";
import Seo from "../../components/seo/Seo";
import "./ContactPage.css";

function ContactPage() {
  return (
    <div className="contact-page">
      <Seo
        title="Contacto"
        description="Habla con Industrias Naisad y solicita cotización de maquila para tu marca."
        path="/contacto"
      />

      <section className="contact-page__hero">
        <div className="container">
          <h1>Contacto</h1>
          <p>Estamos listos para acompañarte en tu proyecto de maquila.</p>
        </div>
      </section>

      <section className="contact-page__info" aria-labelledby="contact-info-title">
        <div className="container contact-page__info-grid">
          <div>
            <h2 id="contact-info-title">Información de contacto</h2>
            <ul className="contact-page__list">
              <li>
                <strong>Teléfono</strong>
                <span>{CONTACT_PLACEHOLDERS.phone}</span>
              </li>
              <li>
                <strong>Correo</strong>
                <span>{CONTACT_PLACEHOLDERS.email}</span>
              </li>
              <li>
                <strong>Dirección</strong>
                <span>{CONTACT_PLACEHOLDERS.address}</span>
              </li>
              <li>
                <strong>Horario</strong>
                <span>{CONTACT_PLACEHOLDERS.hours}</span>
              </li>
            </ul>
          </div>

          <div className="contact-page__map" aria-label="Espacio reservado para mapa">
            <p>Mapa próximamente</p>
          </div>
        </div>
      </section>

      <section
        id="cotizacion"
        className="contact-page__quote"
        aria-labelledby="quote-title"
      >
        <div className="container">
          <h2 id="quote-title">Solicita tu cotización</h2>
          <p className="contact-page__quote-lead">
            Completa el formulario y un asesor comercial te contactará para
            continuar con tu proyecto.
          </p>
          <QuoteForm />
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
