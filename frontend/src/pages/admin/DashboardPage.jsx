import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getQuoteStatsRequest } from "../../services/quotes.service";
import "./DashboardPage.css";

function DashboardPage() {
  const { user, roleLabel } = useAuth();
  const { refreshQuoteStats } = useOutletContext() || {};
  const [newCount, setNewCount] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const response = await getQuoteStatsRequest({ skipLoading: true });
        if (!cancelled) {
          setNewCount(response.data?.byStatus?.nueva || 0);
          setMonthTotal(response.data?.monthTotal || 0);
          refreshQuoteStats?.();
        }
      } catch {
        // silencioso
      }
    }

    loadStats();
    return () => {
      cancelled = true;
    };
  }, [refreshQuoteStats]);

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard__header">
        <h2>Hola, {user?.name}</h2>
        <p>
          Sesión activa como <strong>{roleLabel}</strong>. Las métricas
          avanzadas se completarán en el Sprint 5.
        </p>
      </header>

      <div className="admin-dashboard__grid">
        <Link
          to="/admin/solicitudes?status=nueva"
          className="admin-dashboard__tile admin-dashboard__tile--link"
        >
          <h3>Solicitudes nuevas</h3>
          <p className="admin-dashboard__metric">{newCount}</p>
          <span>Ir a la bandeja filtrada</span>
        </Link>

        <article className="admin-dashboard__tile">
          <h3>Solicitudes del mes</h3>
          <p className="admin-dashboard__metric">{monthTotal}</p>
          <span>Total recibido en el mes actual</span>
        </article>

        <article className="admin-dashboard__tile admin-dashboard__tile--muted">
          <h3>Actividad reciente</h3>
          <p>Disponible próximamente</p>
        </article>
      </div>
    </section>
  );
}

export default DashboardPage;
