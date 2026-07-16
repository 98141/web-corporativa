import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar/Sidebar";
import Button from "../components/common/Button/Button";
import { useAuth } from "../context/AuthContext";
import { getQuoteStatsRequest } from "../services/quotes.service";
import "./AdminLayout.css";

function AdminLayout() {
  const { user, roleLabel, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [newQuotesCount, setNewQuotesCount] = useState(0);

  const refreshStats = useCallback(async () => {
    try {
      const response = await getQuoteStatsRequest({ skipLoading: true });
      setNewQuotesCount(response.data?.byStatus?.nueva || 0);
    } catch {
      // no bloquear el panel
    }
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  return (
    <div className="admin-shell">
      <div
        className={`admin-shell__backdrop ${menuOpen ? "is-visible" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      <Sidebar
        open={menuOpen}
        onNavigate={() => setMenuOpen(false)}
        newQuotesCount={newQuotesCount}
      />

      <div className="admin-shell__main">
        <header className="admin-shell__header">
          <div className="admin-shell__header-left">
            <button
              type="button"
              className="admin-shell__menu-btn"
              aria-label="Abrir menú"
              onClick={() => setMenuOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
            <div>
              <p className="admin-shell__eyebrow">Panel Naisad</p>
              <h1 className="admin-shell__title">Gestión interna</h1>
            </div>
          </div>

          <div className="admin-shell__user">
            <div>
              <strong>{user?.name}</strong>
              <span>{roleLabel}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setConfirmLogout(true)}>
              Cerrar sesión
            </Button>
          </div>
        </header>

        <main className="admin-shell__content">
          <Outlet context={{ refreshQuoteStats: refreshStats }} />
        </main>
      </div>

      {confirmLogout ? (
        <div className="admin-shell__modal" role="dialog" aria-modal="true">
          <div className="admin-shell__modal-panel">
            <h2>Cerrar sesión</h2>
            <p>¿Seguro que deseas cerrar la sesión actual?</p>
            <div className="admin-shell__modal-actions">
              <Button variant="ghost" onClick={() => setConfirmLogout(false)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setConfirmLogout(false);
                  logout({ notify: true });
                }}
              >
                Cerrar sesión
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default AdminLayout;
