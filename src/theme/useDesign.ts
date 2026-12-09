import { useContext } from "react";
import { DesignContext, type DesignContextValue } from "./DesignContext";

export function useDesign(): DesignContextValue {
  const context = useContext(DesignContext);
  if (context === null) {
    throw new Error("useDesign must be used inside <DesignProvider>.");
  }
  return context;
}
