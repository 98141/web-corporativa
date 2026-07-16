import { useId, useState } from "react";
import { PASSWORD_REQUIREMENTS } from "../../../utils/passwordRules";
import "./PasswordField.css";

function EyeIcon({ hidden }) {
  if (hidden) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 3l18 18M10.6 10.7a2 2 0 002.8 2.8M9.9 4.3A10.7 10.7 0 0112 4c5.5 0 9 5.5 9 5.5a16 16 0 01-2.1 2.7M6.2 6.2C4.2 7.5 3 9.5 3 9.5S6.5 15 12 15c1 0 1.9-.2 2.8-.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12s3.5-5.5 9-5.5 9 5.5 9 5.5-3.5 5.5-9 5.5S3 12 3 12z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function PasswordField({
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  autoComplete = "new-password",
  showRequirements = true,
}) {
  const generatedId = useId();
  const inputId = name || generatedId;
  const requirementsId = `${inputId}-requirements`;
  const errorId = `${inputId}-error`;
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <label className="ui-field__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="password-field__control">
        <input
          id={inputId}
          name={name}
          type={visible ? "text" : "password"}
          className="ui-field__input"
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={`${showRequirements ? requirementsId : ""}${
            error ? ` ${errorId}` : ""
          }`.trim() || undefined}
        />
        <button
          type="button"
          className="password-field__toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
        >
          <EyeIcon hidden={visible} />
        </button>
      </div>

      {showRequirements ? (
        <ul
          id={requirementsId}
          className="password-field__requirements"
          aria-label="Requisitos de contraseña"
        >
          {PASSWORD_REQUIREMENTS.map((requirement) => {
            const complete = requirement.test(value || "");
            return (
              <li
                key={requirement.id}
                className={complete ? "is-complete" : ""}
              >
                <span aria-hidden="true">{complete ? "✓" : "○"}</span>
                {requirement.label}
              </li>
            );
          })}
        </ul>
      ) : null}

      {error ? (
        <span id={errorId} className="ui-field__error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export default PasswordField;
