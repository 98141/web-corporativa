import { useEffect } from "react";
import useUnsavedChangesContext from "./useUnsavedChangesContext";

export default function useUnsavedChanges(isDirty) {
  const { setIsDirty, requestExit, clearDirty } =
    useUnsavedChangesContext();

  useEffect(() => {
    setIsDirty(Boolean(isDirty));
  }, [isDirty, setIsDirty]);

  useEffect(
    () => () => {
      setIsDirty(false);
    },
    [setIsDirty]
  );

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (!isDirty) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  return {
    confirmExit: requestExit,
    clearDirty,
  };
}
