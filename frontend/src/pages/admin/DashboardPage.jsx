import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getQuoteStatsRequest } from "../../services/quotes.service";
import {
  QUOTE_STATUSES,
  QUOTE_STATUS_LABELS,
} from "../../utils/quoteLabels";
import "./DashboardPage.css";

function DashboardPage() {
  const { user, roleLabel } = useAuth();
  const { refreshQuoteStats } = useOutletContext() || {};
  const [newCount, setNewCount] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);
  const [globalByStatus, setGlobalByStatus] = useState({});
  const isAdvisor = user?.role === "asesor";

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const response = await getQuoteStatsRequest({ skipLoading: true });
        if (!cancelled) {
          setGlobalByStatus(response.data?.byStatus || {});
          setNewCount(
            isAdvisor
              ? response.data?.assignedToMe?.byStatus?.nueva || 0
              : response.data?.byStatus?.nueva || 0
          );
          setMonthTotal(
            isAdvisor
              ? response.data?.assignedToMe?.monthTotal || 0
              : response.data?.monthTotal || 0
          );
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
  }, [refreshQuoteStats, isAdvisor]);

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
          <h3>{isAdvisor ? "Mis solicitudes nuevas" : "Solicitudes nuevas"}</h3>
          <p className="admin-dashboard__metric">{newCount}</p>
          <span>Ir a la bandeja filtrada</span>
        </Link>

        <article className="admin-dashboard__tile">
          <h3>{isAdvisor ? "Mis solicitudes del mes" : "Solicitudes del mes"}</h3>
          <p className="admin-dashboard__metric">{monthTotal}</p>
          <span>
            {isAdvisor
              ? "Asignadas a ti durante el mes actual"
              : "Total recibido en el mes actual"}
          </span>
        </article>

        {!isAdvisor ? (
          <article className="admin-dashboard__tile admin-dashboard__tile--muted">
            <h3>Actividad reciente</h3>
            <p>Disponible próximamente</p>
          </article>
        ) : null}
      </div>

      {isAdvisor ? (
        <section className="admin-dashboard__global">
          <h3>Conteos globales</h3>
          <p>Vista informativa de todas las solicitudes por estado.</p>
          <div className="admin-dashboard__global-grid">
            {QUOTE_STATUSES.map((status) => (
              <article key={status}>
                <strong>{globalByStatus[status] || 0}</strong>
                <span>{QUOTE_STATUS_LABELS[status]}</span>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}

export default DashboardPage;
