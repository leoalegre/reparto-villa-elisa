import { BrandLogoFrame, type BrandLogoFrameVariant } from "./BrandLogoFrame";

interface LayoutBrandLogoProps {
  /** Barra superior horizontal: recuadro un poco más chico. */
  variant?: Extract<BrandLogoFrameVariant, "header" | "compact" | "compactToolbar">;
}

export function LayoutBrandLogo({ variant = "header" }: LayoutBrandLogoProps) {
  return <BrandLogoFrame variant={variant} />;
}
