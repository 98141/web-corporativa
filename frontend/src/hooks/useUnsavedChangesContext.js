import { useContext } from "react";
import UnsavedChangesContext from "../context/unsavedChangesStore";

export default function useUnsavedChangesContext() {
  const context = useContext(UnsavedChangesContext);
  if (!context) {
    throw new Error(
      "useUnsavedChangesContext debe usarse dentro de UnsavedChangesProvider"
    );
  }
  return context;
}
