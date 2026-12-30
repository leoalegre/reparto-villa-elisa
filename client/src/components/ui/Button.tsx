/**
 * Boton unificado con variantes alineadas a los design tokens (index.css).
 * Usa las mismas clases .btn-* existentes para no romper estilos.
 *
 * Si no se pasa `tooltip`, el componente intenta inferir uno desde el
 * `aria-label` o el texto visible del boton para mantener la ayuda
 * contextual consistente en todo el sistema.
 */

import { Children, isValidElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import {
  IcoAdjustBalance,
  IcoApply,
  IcoArrowLeft,
  IcoClearFilters,
  IcoColumns,
  IcoDownload,
  IcoPago,
  IcoPencil,
  IcoPlus,
  IcoPdf,
  IcoRecalculate,
  IcoSave,
  IcoSearch,
  IcoTransfer,
  IcoTrash,
  IcoUpload,
} from "../Icons";
import { Tooltip } from "./Tooltip";

export type ButtonVariant =
  | "new"
  | "edit"
  | "delete"
  | "ghost"
  | "export"
  | "columns"
  | "clear"
  | "primary";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  new: "btn-new",
  edit: "btn-edit",
  delete: "btn-delete",
  ghost: "btn-ghost",
  export: "btn-export",
  columns: "btn-columns",
  clear: "btn-clear",
  primary: "btn-primary",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "default" | "sm";
  icon?: ReactNode;
  children: ReactNode;
  tooltip?: string | false;
  tooltipPlacement?: "top" | "bottom";
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map((item) => extractText(item)).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children ?? "");
  return "";
}

function normalizeLabel(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function inferButtonIcon(variant: ButtonVariant, children: ReactNode) {
  const label = normalizeLabel(extractText(Children.toArray(children)));

  if (variant === "clear" || label.includes("limpiar")) return <IcoClearFilters />;
  if (label.includes("volver") || label.includes("cancelar")) return <IcoArrowLeft />;
  if (label.includes("aplicar")) return <IcoApply />;
  if (label.includes("recalcular")) return <IcoRecalculate />;
  if (label.includes("ajustar")) return <IcoAdjustBalance />;
  if (label.startsWith("crear") || label.startsWith("nuevo") || label.startsWith("nueva") || label.startsWith("agregar")) {
    return <IcoPlus />;
  }
  if (label.includes("guard") || label.includes("registr") || label.includes("confirmar")) return <IcoSave />;
  if (label.includes("excel") || label.includes("descargar") || label === "plantilla" || label.startsWith("plantilla ")) {
    return <IcoDownload />;
  }
  if (label.includes("pdf")) return <IcoPdf />;
  if (label.includes("import") || label.includes("subir") || label.includes("seleccionar archivo") || label.includes("carga archivo")) {
    return <IcoUpload />;
  }
  if (label.includes("buscar")) return <IcoSearch />;
  if (label.includes("transferencia")) return <IcoTransfer />;
  if (label.includes("pago")) return <IcoPago />;
  if (label.includes("editar") || label.includes("modificar")) return <IcoPencil />;

  if (variant === "new") return <IcoPlus />;
  if (variant === "export") return <IcoDownload />;
  if (variant === "columns") return <IcoColumns />;
  if (variant === "delete") return <IcoTrash />;
  if (variant === "primary") return <IcoSave />;

  return null;
}

function inferTooltipContent(children: ReactNode, ariaLabel?: string): string {
  const fromAria = typeof ariaLabel === "string" ? ariaLabel.trim() : "";
  if (fromAria) return fromAria;

  return extractText(Children.toArray(children))
    .replace(/\s+/g, " ")
    .trim();
}

export function Button({
  variant = "edit",
  size = "default",
  icon,
  className = "",
  children,
  disabled,
  type = "button",
  tooltip,
  tooltipPlacement,
  "aria-label": ariaLabel,
  ...rest
}: ButtonProps) {
  const baseClass = "btn";
  const variantClass = VARIANT_CLASS[variant];
  const sizeClass = size === "sm" ? "btn-sm" : "";
  const combined = [baseClass, variantClass, sizeClass, className].filter(Boolean).join(" ");
  const resolvedIcon = icon ?? inferButtonIcon(variant, children);
  const resolvedTooltip =
    tooltip === false
      ? ""
      : typeof tooltip === "string" && tooltip.trim()
        ? tooltip.trim()
        : inferTooltipContent(children, ariaLabel);

  const buttonNode = (
    <button
      type={type}
      className={combined}
      data-button-variant={variant}
      disabled={disabled}
      aria-label={ariaLabel}
      {...rest}
    >
      {resolvedIcon && <span className="btn-icon">{resolvedIcon}</span>}
      {children}
    </button>
  );

  if (resolvedTooltip) {
    return (
      <Tooltip content={resolvedTooltip} placement={tooltipPlacement}>
        {buttonNode}
      </Tooltip>
    );
  }

  return buttonNode;
}
