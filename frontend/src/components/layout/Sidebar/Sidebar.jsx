import { NavLink } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import NavIcon from "./NavIcon";
import "./Sidebar.css";

function Sidebar({ open = false, onNavigate, newQuotesCount = 0 }) {
  const { hasRole } = useAuth();

  const links = [
    {
      to: "/admin",
      end: true,
      label: "Dashboard",
      icon: "dashboard",
      visible: true,
    },
    {
      to: "/admin/solicitudes",
      label: "Solicitudes",
      icon: "quotes",
      visible: true,
      badge: newQuotesCount,
    },
    {
      to: "/admin/productos",
      label: "Productos",
      icon: "products",
      visible: hasRole("superadmin", "admin"),
    },
    {
      to: "/admin/categorias",
      label: "Categorías",
      icon: "categories",
      visible: hasRole("superadmin", "admin"),
    },
    {
      to: "/admin/servicios",
      label: "Servicios",
      icon: "services",
      visible: hasRole("superadmin", "admin"),
    },
    {
      to: "/admin/contenido",
      label: "Contenido",
      icon: "content",
      visible: hasRole("superadmin", "admin"),
    },
    {
      to: "/admin/usuarios",
      label: "Usuarios",
      icon: "users",
      visible: hasRole("superadmin"),
    },
    {
      to: "/admin/design-system",
      label: "Design system",
      icon: "design",
      visible: hasRole("superadmin"),
    },
  ];

  return (
    <aside className={`admin-sidebar ${open ? "admin-sidebar--open" : ""}`}>
      <div className="admin-sidebar__brand">
        <div className="admin-sidebar__logo-card">
          <span className="admin-sidebar__brand-mark">N</span>
        </div>
        <div>
          <strong>Industrias Naisad</strong>
          <small>Panel administrativo</small>
        </div>
      </div>

      <nav className="admin-sidebar__nav" aria-label="Navegación del panel">
        {links
          .filter((link) => link.visible)
          .map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className="admin-sidebar__link"
              onClick={onNavigate}
            >
              <NavIcon name={link.icon} />
              <span className="admin-sidebar__label">{link.label}</span>
              {link.badge > 0 ? (
                <span className="admin-sidebar__badge">{link.badge}</span>
              ) : null}
            </NavLink>
          ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
