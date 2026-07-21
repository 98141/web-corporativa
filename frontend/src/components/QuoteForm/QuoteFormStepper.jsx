const STATUS_LABEL = {
  completed: "Completado",
  active: "En curso",
  pending: "Pendiente",
};

function QuoteFormStepper({ steps, currentStep, maxStepReached, onStepClick }) {
  return (
    <nav className="quote-stepper-wrap" aria-label="Progreso del formulario de cotización">
      <ol className="quote-stepper">
        {steps.map((step, index) => {
          const status =
            index < currentStep ? "completed" : index === currentStep ? "active" : "pending";
          const clickable = index <= maxStepReached && index !== currentStep;

          return (
            <li key={step.key} className={`quote-stepper__item is-${status}`}>
              <button
                type="button"
                className="quote-stepper__button"
                disabled={!clickable}
                aria-current={index === currentStep ? "step" : undefined}
                onClick={() => clickable && onStepClick(index)}
              >
                <span className="quote-stepper__circle" aria-hidden="true">
                  {status === "completed" ? "✓" : index + 1}
                </span>
                <span className="quote-stepper__text">
                  <span className="quote-stepper__name">{step.label}</span>
                  <span className="quote-stepper__state">{STATUS_LABEL[status]}</span>
                </span>
              </button>
              {index < steps.length - 1 ? (
                <span className="quote-stepper__connector" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="quote-stepper-mobile">
        <p className="quote-stepper-mobile__label">
          Paso {currentStep + 1} de {steps.length} — {steps[currentStep].label}
        </p>
        <div className="quote-stepper-mobile__track">
          <div
            className="quote-stepper-mobile__fill"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}

export default QuoteFormStepper;
