import Seo from "../../components/seo/Seo";
import "./PublicPlaceholderPage.css";

function PublicPlaceholderPage({ title, path = "", description }) {
  return (
    <section className="public-placeholder">
      <Seo
        title={title}
        description={
          description ||
          `${title} — Industrias Naisad. Contenido en construcción.`
        }
        path={path}
      />
      <div className="public-placeholder__hero">
        <div className="container">
          <h1>{title}</h1>
          <p>Contenido en construcción</p>
        </div>
      </div>
    </section>
  );
}

export default PublicPlaceholderPage;
