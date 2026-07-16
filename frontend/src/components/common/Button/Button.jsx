import { Link } from "react-router-dom";
import "./Button.css";

function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  loading = false,
  to,
  href,
  as,
  ...props
}) {
  const classes = [
    "ui-button",
    `ui-button--${variant}`,
    `ui-button--${size}`,
    loading ? "ui-button--loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = loading ? "Cargando..." : children;

  if (to) {
    return (
      <Link to={to} className={classes} aria-disabled={disabled || loading || undefined} {...props}>
        {content}
      </Link>
    );
  }

  if (href || as === "a") {
    return (
      <a href={href} className={classes} aria-disabled={disabled || loading || undefined} {...props}>
        {content}
      </a>
    );
  }

  const Component = as || "button";

  return (
    <Component
      type={Component === "button" ? type : undefined}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {content}
    </Component>
  );
}

export default Button;
