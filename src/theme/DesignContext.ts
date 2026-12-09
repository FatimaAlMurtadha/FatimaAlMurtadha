import { createContext } from "react";
import type { Design } from "./design";

export interface DesignContextValue {
  /** The design currently shown (the visitor's choice, else the default). */
  design: Design;
  /** Set and persist a choice. */
  setDesign: (design: Design) => void;
}

export const DesignContext = createContext<DesignContextValue | null>(null);
