import "./Card.css";

function Card({ children, className = "", as: Component = "div", ...props }) {
  const classes = ["ui-card", className].filter(Boolean).join(" ");

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}

export default Card;
