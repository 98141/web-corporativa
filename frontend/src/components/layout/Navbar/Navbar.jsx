import { useEffect, useId, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Button from "../../common/Button/Button";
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

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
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
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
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
        </nav>
      </aside>
    </header>
  );
}

export default Navbar;
