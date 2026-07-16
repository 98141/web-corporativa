import "./PublicPlaceholderPage.css";

function PublicPlaceholderPage({ title }) {
  return (
    <section className="public-placeholder">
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
