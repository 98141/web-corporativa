import { forwardRef } from "react";
import "../Input/Input.css";

const Textarea = forwardRef(function Textarea(
  { label, id, error, className = "", ...props },
  ref
) {
  const textareaId = id || props.name;
  const errorId = error ? `${textareaId}-error` : undefined;

  return (
    <label className={`ui-field ${className}`.trim()} htmlFor={textareaId}>
      {label ? <span className="ui-field__label">{label}</span> : null}
      <textarea
        id={textareaId}
        ref={ref}
        className="ui-field__textarea"
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        {...props}
      />
      {error ? (
        <span id={errorId} className="ui-field__error">
          {error}
        </span>
      ) : null}
    </label>
  );
});

export default Textarea;
