import { type ReactNode, useEffect, useState } from "react";
import { DesignContext } from "./DesignContext";
import { applyDesignToDocument, type Design, readStoredDesign, storeDesign } from "./design";

export function DesignProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<Design>(readStoredDesign);

  useEffect(() => {
    applyDesignToDocument(design);
  }, [design]);

  function setDesign(next: Design) {
    setDesignState(next);
    storeDesign(next);
  }

  return <DesignContext value={{ design, setDesign }}>{children}</DesignContext>;
}
