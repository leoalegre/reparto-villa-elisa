import logo from "./logo.svg";
export type BrandLogoFrameVariant =
  "header" | "compact" | "compactToolbar" | "login";
export function BrandLogoFrame({
  alt = "Correo Argentino",
  variant,
}: {
  alt?: string;
  variant: BrandLogoFrameVariant;
}) {
  return (
    <span className="postal-brand" data-variant={variant}>
      <img alt={alt} src={logo} />
    </span>
  );
}
