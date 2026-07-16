import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ToastContainer from "../components/feedback/Toast/ToastContainer";
import { setToastHandlers } from "../services/api";

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = "info", message, autoClose = type === "success" }) => {
      toastId += 1;
      const id = toastId;

      setToasts((current) => [
        ...current,
        {
          id,
          type,
          message,
          autoClose,
        },
      ]);

      return id;
    },
    []
  );

  const showSuccess = useCallback(
    (message) => addToast({ type: "success", message, autoClose: true }),
    [addToast]
  );

  const showError = useCallback(
    (message) => addToast({ type: "error", message, autoClose: false }),
    [addToast]
  );

  const showInfo = useCallback(
    (message) => addToast({ type: "info", message, autoClose: true }),
    [addToast]
  );

  const showWarning = useCallback(
    (message) => addToast({ type: "warning", message, autoClose: false }),
    [addToast]
  );

  useEffect(() => {
    setToastHandlers({
      onError: showError,
    });
  }, [showError]);

  const value = useMemo(
    () => ({
      showSuccess,
      showError,
      showInfo,
      showWarning,
      removeToast,
    }),
    [showSuccess, showError, showInfo, showWarning, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast debe usarse dentro de ToastProvider");
  }

  return context;
}
