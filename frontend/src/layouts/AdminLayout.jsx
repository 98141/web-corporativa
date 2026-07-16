import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar/Sidebar";
import Button from "../components/common/Button/Button";
import ConfirmModal from "../components/ui/ConfirmModal/ConfirmModal";
import UserAvatar from "../components/ui/UserAvatar/UserAvatar";
import { useAuth } from "../context/AuthContext";
import { UnsavedChangesProvider } from "../context/UnsavedChangesContext";
import useUnsavedChangesContext from "../hooks/useUnsavedChangesContext";
import { getQuoteStatsRequest } from "../services/quotes.service";
import "./AdminLayout.css";

function AdminLayoutContent() {
  const { user, roleLabel, logout } = useAuth();
  const { isDirty, requestExit } = useUnsavedChangesContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [newQuotesCount, setNewQuotesCount] = useState(0);

  const refreshStats = useCallback(async () => {
    try {
      const response = await getQuoteStatsRequest({ skipLoading: true });
      const isAdvisor = user?.role === "asesor";
      setNewQuotesCount(
        isAdvisor
          ? response.data?.assignedToMe?.byStatus?.nueva || 0
          : response.data?.byStatus?.nueva || 0
      );
    } catch {
      // no bloquear el panel
    }
  }, [user?.role]);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  function handleSidebarNavigation(event, to) {
    if (location.pathname === to) {
      setMenuOpen(false);
      return;
    }

    if (!isDirty) {
      setMenuOpen(false);
      return;
    }

    event.preventDefault();
    requestExit(() => {
      setMenuOpen(false);
      navigate(to);
    });
  }

  function requestLogout() {
    requestExit(() => {
      setMenuOpen(false);
      setConfirmLogout(true);
    });
  }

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
        onBeforeNavigate={handleSidebarNavigation}
        onLogout={requestLogout}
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
            <Link
              to="/admin/perfil"
              className="admin-shell__profile-link"
              onClick={(event) =>
                handleSidebarNavigation(event, "/admin/perfil")
              }
            >
              <UserAvatar user={user} size="md" />
              <div>
                <strong>{user?.name}</strong>
                <span>{roleLabel}</span>
              </div>
            </Link>
            <Button variant="ghost" size="sm" onClick={requestLogout}>
              Cerrar sesión
            </Button>
          </div>
        </header>

        <main className="admin-shell__content">
          <Outlet context={{ refreshQuoteStats: refreshStats }} />
        </main>
      </div>

      <ConfirmModal
        open={confirmLogout}
        title="Cerrar sesión"
        message="¿Seguro que deseas cerrar la sesión actual?"
        confirmText="Cerrar sesión"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout({ notify: true });
        }}
      />
    </div>
  );
}

function AdminLayout() {
  return (
    <UnsavedChangesProvider>
      <AdminLayoutContent />
    </UnsavedChangesProvider>
  );
}

export default AdminLayout;
