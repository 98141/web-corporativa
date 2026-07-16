import { useEffect, useId, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Button from "../../common/Button/Button";
import { useAuth } from "../../../context/AuthContext";
import logoNaisad from "../../../assets/logo_naisad_nav.webp";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/soluciones", label: "Soluciones" },
  { to: "/productos", label: "Productos" },
  { to: "/proceso-de-maquila", label: "Proceso de maquila" },
  { to: "/contacto", label: "Contacto" },
];

const ADMIN_ACCESS_LABEL = "Acceso administradores";

function AdminUserIcon() {
  return (
    <svg
      className="public-navbar__admin-icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.25c1.4-3.2 3.85-4.75 6.5-4.75s5.1 1.55 6.5 4.75" />
    </svg>
  );
}

function Navbar({ variant = "default" }) {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const isMinimal = variant === "minimal";
  const adminTo = isAuthenticated ? "/admin" : "/admin/login";

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 10);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen || isMinimal) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, isMinimal]);

  function closeMenu() {
    setMenuOpen(false);
  }

  if (isMinimal) {
    return (
      <header
        className={`public-navbar public-navbar--minimal ${
          scrolled ? "public-navbar--scrolled" : ""
        }`}
      >
        <div className="public-navbar__inner container">
          <Link to="/" className="public-navbar__brand">
            <img
              src={logoNaisad}
              alt="Industrias Naisad"
              className="public-navbar__logo"
              width={140}
              height={40}
              loading="eager"
              decoding="async"
            />
          </Link>
          <Link to="/" className="public-navbar__back">
            ← Volver al sitio
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className={`public-navbar ${scrolled ? "public-navbar--scrolled" : ""}`}>
      <div className="public-navbar__inner container">
        <Link to="/" className="public-navbar__brand" onClick={closeMenu}>
          <img
            src={logoNaisad}
            alt="Industrias Naisad"
            className="public-navbar__logo"
            width={140}
            height={40}
            loading="eager"
            decoding="async"
          />
        </Link>

        <nav className="public-navbar__desktop" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `public-navbar__link ${isActive ? "is-active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Button to="/contacto#cotizacion" size="sm">
            Solicitar cotización
          </Button>
          <Link
            to={adminTo}
            className="public-navbar__admin"
            aria-label={ADMIN_ACCESS_LABEL}
            title={ADMIN_ACCESS_LABEL}
          >
            <AdminUserIcon />
          </Link>
        </nav>

        <button
          type="button"
          className="public-navbar__burger"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div
        className={`public-navbar__backdrop ${menuOpen ? "is-visible" : ""}`}
        onClick={closeMenu}
        aria-hidden={!menuOpen}
      />

      <aside
        id={menuId}
        className={`public-navbar__drawer ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="public-navbar__drawer-head">
          <img
            src={logoNaisad}
            alt=""
            className="public-navbar__logo"
            width={140}
            height={40}
            loading="lazy"
            decoding="async"
          />
          <button
            type="button"
            className="public-navbar__close"
            aria-label="Cerrar menú"
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        <nav className="public-navbar__drawer-nav" aria-label="Navegación móvil">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `public-navbar__link ${isActive ? "is-active" : ""}`
              }
              onClick={closeMenu}
            >
              {link.label}
            </NavLink>
          ))}
          <Button to="/contacto#cotizacion" onClick={closeMenu}>
            Solicitar cotización
          </Button>
          <Link
            to={adminTo}
            className="public-navbar__admin-mobile"
            onClick={closeMenu}
            title={ADMIN_ACCESS_LABEL}
          >
            <AdminUserIcon />
            <span>{ADMIN_ACCESS_LABEL}</span>
          </Link>
        </nav>
      </aside>
    </header>
  );
}

export default Navbar;
