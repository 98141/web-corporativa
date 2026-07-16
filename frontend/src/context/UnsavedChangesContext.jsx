import {
  useCallback,
  useMemo,
  useState,
} from "react";
import ConfirmModal from "../components/ui/ConfirmModal/ConfirmModal";
import UnsavedChangesContext from "./unsavedChangesStore";

export function UnsavedChangesProvider({ children }) {
  const [isDirty, setIsDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const requestExit = useCallback(
    (action) => {
      if (!isDirty) {
        action?.();
        return true;
      }

      setPendingAction(() => action);
      return false;
    },
    [isDirty]
  );

  const cancelExit = useCallback(() => {
    setPendingAction(null);
  }, []);

  const clearDirty = useCallback(() => {
    setIsDirty(false);
  }, []);

  const confirmExit = useCallback(() => {
    const action = pendingAction;
    setPendingAction(null);
    setIsDirty(false);
    action?.();
  }, [pendingAction]);

  const value = useMemo(
    () => ({
      isDirty,
      setIsDirty,
      requestExit,
      clearDirty,
    }),
    [clearDirty, isDirty, requestExit]
  );

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
      <ConfirmModal
        open={Boolean(pendingAction)}
        title="Cambios sin guardar"
        message="Tienes cambios sin guardar. ¿Salir de todas formas?"
        variant="danger"
        confirmText="Salir sin guardar"
        cancelText="Seguir editando"
        onCancel={cancelExit}
        onConfirm={confirmExit}
      />
    </UnsavedChangesContext.Provider>
  );
}
