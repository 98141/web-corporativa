import { forwardRef } from "react";
import "../Input/Input.css";

const Select = forwardRef(function Select(
  { label, id, error, className = "", children, ...props },
  ref
) {
  const selectId = id || props.name;
  const errorId = error ? `${selectId}-error` : undefined;

  return (
    <label className={`ui-field ${className}`.trim()} htmlFor={selectId}>
      {label ? <span className="ui-field__label">{label}</span> : null}
      <select
        id={selectId}
        ref={ref}
        className="ui-field__select"
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <span id={errorId} className="ui-field__error">
          {error}
        </span>
      ) : null}
    </label>
  );
});

export default Select;
