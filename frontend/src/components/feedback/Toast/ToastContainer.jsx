import { useEffect } from "react";
import "./ToastContainer.css";

function ToastItem({ toast, onClose }) {
  const durationMs = toast.type === "error" ? 5000 : 4000;

  useEffect(() => {
    if (!toast.autoClose) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      onClose(toast.id);
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [toast, onClose, durationMs]);

  return (
    <div
      className={`toast toast--${toast.type}`}
      role={toast.type === "error" ? "alert" : "status"}
      style={
        toast.autoClose
          ? { "--toast-duration": `${durationMs}ms` }
          : undefined
      }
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
