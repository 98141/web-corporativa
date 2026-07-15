import { useAuth } from "../../context/AuthContext";
import "./DashboardPage.css";

const PLACEHOLDER_CARDS = [
  {
    title: "Solicitudes del mes",
    description: "Disponible próximamente",
  },
  {
    title: "Estado de cotizaciones",
    description: "Disponible próximamente",
  },
  {
    title: "Actividad reciente",
    description: "Disponible próximamente",
  },
];

function DashboardPage() {
  const { user, roleLabel } = useAuth();

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard__header">
        <h2>Hola, {user?.name}</h2>
        <p>
          Sesión activa como <strong>{roleLabel}</strong>. Las métricas del
          panel se completarán en el Sprint 5.
        </p>
      </header>

      <div className="admin-dashboard__grid">
        {PLACEHOLDER_CARDS.map((card) => (
          <article key={card.title} className="admin-dashboard__tile">
            <h3>{card.title}</h3>
            <p>{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DashboardPage;
