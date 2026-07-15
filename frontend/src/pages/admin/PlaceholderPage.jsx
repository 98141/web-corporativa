import "./PlaceholderPage.css";

function PlaceholderPage({ title }) {
  return (
    <section className="admin-placeholder">
      <h2>{title}</h2>
      <p>Disponible próximamente. Este módulo se implementará en un sprint posterior.</p>
    </section>
  );
}

export default PlaceholderPage;
