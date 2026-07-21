import Button from "../common/Button/Button";

function StepNavigation({ showBack, onBack, showNext, onNext, nextLabel = "Siguiente" }) {
  return (
    <div className="quote-nav">
      <div className="quote-nav__inner">
        {showBack ? (
          <Button type="button" variant="ghost" size="lg" onClick={onBack}>
            Anterior
          </Button>
        ) : (
          <span className="quote-nav__spacer" aria-hidden="true" />
        )}
        {showNext ? (
          <Button type="button" variant="primary" size="lg" onClick={onNext}>
            {nextLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export default StepNavigation;
