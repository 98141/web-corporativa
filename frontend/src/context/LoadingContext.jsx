import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import LoadingOverlay from "../components/feedback/Loading/LoadingOverlay";
import { setLoadingHandlers } from "../services/api";

const LoadingContext = createContext(null);

export function LoadingProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const counterRef = useRef(0);

  const startLoading = useCallback(() => {
    counterRef.current += 1;
    setVisible(true);
  }, []);

  const stopLoading = useCallback(() => {
    counterRef.current = Math.max(0, counterRef.current - 1);
    if (counterRef.current === 0) {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    setLoadingHandlers({
      start: startLoading,
      stop: stopLoading,
    });
  }, [startLoading, stopLoading]);

  const value = useMemo(
    () => ({
      isLoading: visible,
      startLoading,
      stopLoading,
    }),
    [visible, startLoading, stopLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <LoadingOverlay visible={visible} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);

  if (!context) {
    throw new Error("useLoading debe usarse dentro de LoadingProvider");
  }

  return context;
}
