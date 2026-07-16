import { forwardRef } from "react";
import "./Input.css";

const Input = forwardRef(function Input(
  { label, id, type = "text", error, className = "", ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <label className={`ui-field ${className}`.trim()} htmlFor={inputId}>
      {label ? <span className="ui-field__label">{label}</span> : null}
      <input
        id={inputId}
        ref={ref}
        type={type}
        className="ui-field__input"
        {...props}
      />
      {error ? <span className="ui-field__error">{error}</span> : null}
    </label>
  );
});

export default Input;
