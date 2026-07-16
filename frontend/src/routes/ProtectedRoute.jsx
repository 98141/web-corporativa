import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import LoadingOverlay from "../components/feedback/Loading/LoadingOverlay";
import { useAuth } from "../context/AuthContext";
import "./ProtectedRoute.css";

function ForbiddenPanel() {
  return (
    <section className="forbidden-panel">
      <h2>403 — No tienes permisos para acceder a este módulo</h2>
      <p>Tu rol actual no tiene acceso a esta sección del panel.</p>
      <Link to="/admin" className="forbidden-panel__link">
        Volver al dashboard
      </Link>
    </section>
  );
}

function ProtectedRoute({ roles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingOverlay visible />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <ForbiddenPanel />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
