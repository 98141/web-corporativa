import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";
import PlaceholderPage from "../pages/admin/PlaceholderPage";

const LoginPage = lazy(() => import("../pages/admin/LoginPage"));
const DashboardPage = lazy(() => import("../pages/admin/DashboardPage"));
const UsersPage = lazy(() => import("../pages/admin/UsersPage"));
const DesignSystemPage = lazy(() => import("../pages/admin/DesignSystemPage"));

function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/login" replace />} />

        <Route path="/admin/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="solicitudes"
              element={<PlaceholderPage title="Solicitudes" />}
            />

            <Route element={<ProtectedRoute roles={["superadmin", "admin"]} />}>
              <Route
                path="productos"
                element={<PlaceholderPage title="Productos" />}
              />
              <Route
                path="categorias"
                element={<PlaceholderPage title="Categorías" />}
              />
              <Route
                path="servicios"
                element={<PlaceholderPage title="Servicios" />}
              />
              <Route
                path="contenido"
                element={<PlaceholderPage title="Contenido" />}
              />
            </Route>

            <Route element={<ProtectedRoute roles={["superadmin"]} />}>
              <Route path="usuarios" element={<UsersPage />} />
              <Route path="design-system" element={<DesignSystemPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
