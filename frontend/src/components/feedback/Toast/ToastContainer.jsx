import { useEffect } from "react";
import "./ToastContainer.css";

function ToastItem({ toast, onClose }) {
  useEffect(() => {
    if (!toast.autoClose) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      onClose(toast.id);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div
      className={`toast toast--${toast.type}`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <p className="toast__message">{toast.message}</p>
      {toast.autoClose ? <span className="toast__progress" aria-hidden="true" /> : null}
      <button
        type="button"
        className="toast__close"
        onClick={() => onClose(toast.id)}
        aria-label="Cerrar notificación"
      >
        ×
      </button>
    </div>
  );
}

function ToastContainer({ toasts, onClose }) {
  if (!toasts.length) {
    return null;
  }

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
}

export default ToastContainer;
