import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo from "../../components/seo/Seo";
import "./NotFoundPage.css";

function NotFoundPage() {
  return (
    <section className="not-found">
      <Seo
        title="Página no encontrada"
        description="El contenido solicitado no existe."
        noIndex
      />
      <div className="container not-found__inner">
        <p className="not-found__code">404</p>
        <h1>Página no encontrada</h1>
        <p>El contenido que buscas no existe o fue movido.</p>
        <div className="not-found__actions">
          <Button to="/">Ir al inicio</Button>
          <Link to="/contacto" className="not-found__secondary">
            Ir a contacto
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
