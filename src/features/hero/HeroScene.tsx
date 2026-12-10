import { useDesign } from "../../theme/useDesign";
import { QamariyaScene } from "./QamariyaScene";
import { SanaaScene } from "./SanaaScene";

/** The hero's decorative background, one per design. */
export function HeroScene() {
  const { design } = useDesign();
  return design === "qamariya" ? <QamariyaScene /> : <SanaaScene />;
}
