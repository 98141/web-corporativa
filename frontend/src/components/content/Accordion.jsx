import { useId } from "react";
import "./Accordion.css";

function Accordion({ items = [], openId, onToggle }) {
  const baseId = useId();

  function handleKeyDown(event, itemId) {
    const index = items.findIndex((item) => item.id === itemId);
    if (index < 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = items[(index + 1) % items.length];
      onToggle(next.id);
      document.getElementById(`${baseId}-trigger-${next.id}`)?.focus();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = items[(index - 1 + items.length) % items.length];
      onToggle(prev.id);
      document.getElementById(`${baseId}-trigger-${prev.id}`)?.focus();
    }
  }

  return (
    <div className="accordion">
      {items.map((item) => {
        const expanded = openId === item.id;
        const panelId = `${baseId}-panel-${item.id}`;
        const triggerId = `${baseId}-trigger-${item.id}`;

        return (
          <div key={item.id} className="accordion__item">
            <h3 className="accordion__heading">
              <button
                id={triggerId}
                type="button"
                className="accordion__trigger"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => onToggle(expanded ? null : item.id)}
                onKeyDown={(event) => handleKeyDown(event, item.id)}
              >
                <span>{item.title}</span>
                <span className="accordion__icon" aria-hidden="true">
                  {expanded ? "−" : "+"}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!expanded}
              className="accordion__panel"
            >
              <p>{item.content}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
