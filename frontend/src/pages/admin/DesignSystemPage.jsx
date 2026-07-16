import "./DesignSystemPage.css";

const COLOR_TOKENS = [
  { name: "--color-primary", value: "#c8322b" },
  { name: "--color-primary-dark", value: "#8f1f1a" },
  { name: "--color-secondary", value: "#1f2b4d" },
  { name: "--color-secondary-light", value: "#2e3f6e" },
  { name: "--color-light", value: "#f7f7f7" },
  { name: "--color-success", value: "#1e8e5a" },
  { name: "--color-warning", value: "#d99a1b" },
  { name: "--color-error", value: "#c8322b" },
];

function DesignSystemPage() {
  return (
    <section className="design-system">
      <header className="design-system__header">
        <h2>Design system</h2>
        <p>
          Referencia interna de tokens visuales. Acceso restringido a
          superadministrador (D-015).
        </p>
      </header>

      <div className="design-system__grid">
        {COLOR_TOKENS.map((token) => (
          <article key={token.name} className="design-system__swatch">
            <span style={{ background: token.value }} />
            <strong>{token.name}</strong>
            <small>{token.value}</small>
          </article>
        ))}
      </div>

      <div className="design-system__type">
        <h3 style={{ fontFamily: "var(--font-heading)" }}>Manrope — títulos</h3>
        <p style={{ fontFamily: "var(--font-base)" }}>
          Inter — texto general del panel y sitio público.
        </p>
      </div>
    </section>
  );
}

export default DesignSystemPage;
