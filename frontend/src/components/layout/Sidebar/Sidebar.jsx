import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import NavIcon from "./NavIcon";
import "./Sidebar.css";

const CONTENT_LINKS = [
  { to: "/admin/inicio", label: "Inicio" },
  { to: "/admin/nosotros", label: "Nosotros" },
  { to: "/admin/proceso", label: "Proceso" },
  { to: "/admin/faqs", label: "FAQs" },
  { to: "/admin/testimonios", label: "Testimonios" },
  { to: "/admin/contacto-info", label: "Contacto" },
  { to: "/admin/legales", label: "Legales" },
];

function Sidebar({
  open = false,
  onNavigate,
  onBeforeNavigate,
  onLogout,
  newQuotesCount = 0,
}) {
  const { hasRole } = useAuth();
  const location = useLocation();
  const canManageContent = hasRole("superadmin", "admin");

  const contentActive = useMemo(
    () => CONTENT_LINKS.some((link) => location.pathname.startsWith(link.to)),
    [location.pathname]
  );

  const [contentOpen, setContentOpen] = useState(contentActive);

  useEffect(() => {
    if (contentActive) {
      setContentOpen(true);
    }
  }, [contentActive]);

  const primaryLinks = [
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
      visible: canManageContent,
    },
    {
      to: "/admin/categorias",
      label: "Categorías",
      icon: "categories",
      visible: canManageContent,
    },
    {
      to: "/admin/servicios",
      label: "Servicios",
      icon: "services",
      visible: canManageContent,
    },
  ];

  const secondaryLinks = [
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

  function handleLinkClick(event, to) {
    onBeforeNavigate?.(event, to);
    if (!event.defaultPrevented) {
      onNavigate?.();
    }
  }

  function renderLink(link) {
    return (
      <NavLink
        key={link.to}
        to={link.to}
        end={link.end}
        className="admin-sidebar__link"
        onClick={(event) => handleLinkClick(event, link.to)}
      >
        <NavIcon name={link.icon} />
        <span className="admin-sidebar__label">{link.label}</span>
        {link.badge > 0 ? (
          <span className="admin-sidebar__badge">{link.badge}</span>
        ) : null}
      </NavLink>
    );
  }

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
        {primaryLinks.filter((link) => link.visible).map(renderLink)}

        {canManageContent ? (
          <div className="admin-sidebar__group">
            <button
              type="button"
              className={`admin-sidebar__group-toggle ${
                contentActive ? "admin-sidebar__group-toggle--active" : ""
              }`}
              aria-expanded={contentOpen}
              onClick={() => setContentOpen((current) => !current)}
            >
              <NavIcon name="content" />
              <span className="admin-sidebar__label">Contenido</span>
              <span
                className={`admin-sidebar__chevron ${
                  contentOpen ? "admin-sidebar__chevron--open" : ""
                }`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>

            {contentOpen ? (
              <div className="admin-sidebar__subnav">
                {CONTENT_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className="admin-sidebar__sublink"
                    onClick={(event) => handleLinkClick(event, link.to)}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {secondaryLinks.filter((link) => link.visible).map(renderLink)}
      </nav>

      <div className="admin-sidebar__account">
        {renderLink({
          to: "/admin/perfil",
          label: "Mi perfil",
          icon: "users",
        })}
        <button
          type="button"
          className="admin-sidebar__link admin-sidebar__logout"
          onClick={onLogout}
        >
          <NavIcon name="logout" />
          <span className="admin-sidebar__label">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
