import { Link } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Seo from "../../components/seo/Seo";
import "./HomePage.css";

function HomePage() {
  return (
    <div className="home-page">
      <Seo
        title="Inicio"
        description="Maquila industrial para marcas privadas: hogar, ropa y cuidado personal."
        path="/"
      />

      <section className="home-page__hero">
        <div className="container home-page__hero-inner">
          <p className="home-page__eyebrow">Industrias Naisad</p>
          <h1>Maquila con capacidad industrial y calidad trazable</h1>
          <p>
            Fabricamos productos de aseo del hogar, cuidado de la ropa y cuidado
            personal para marcas privadas. Conoce nuestro catálogo y solicita
            cotización.
          </p>
          <div className="home-page__actions">
            <Button size="lg" to="/productos">
              Ver productos
            </Button>
            <Button size="lg" variant="ghost" to="/contacto#cotizacion">
              Solicitar cotización
            </Button>
          </div>
          <p className="home-page__secondary">
            También puedes explorar nuestras{" "}
            <Link to="/soluciones">soluciones de servicio</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
