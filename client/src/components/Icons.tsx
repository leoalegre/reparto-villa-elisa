type IconProps = { size?: number; className?: string };

const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const baseUrl = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || "";

type AssetIconProps = IconProps & {
  src: string;
  dataIcon: string;
};

function AssetIcon({ size = 14, className, src, dataIcon }: AssetIconProps) {
  const paths:Record<string,string>={
    new:"M12 4V20 M4 12H20",edit:"M4 16L16 4 20 8 8 20 4 20Z",delete:"M4 6H20 M9 3H15 M6 7L7 21H17L18 7 M10 10V17 M14 10V17",
    void:"M3 12a9 9 0 1 0 18 0 9 9 0 1 0 -18 0 M6 6L18 18",apply:"M4 12L10 18 21 6",download:"M12 3V15 M7 10L12 15 17 10 M4 16V21H20V16",
    "settings-columns":"M3 4H21V20H3Z M9 4V20 M15 4V20",back:"M20 12H4 M10 6L4 12 10 18",save:"M4 3H16L21 8V21H4Z M8 3V9H16V3 M8 21V14H17V21",recalculate:"M20 11A8 8 0 1 0 18 18 M15 11H21V5",
    "clear-filters":"M4 4H20L12 13V20 M16 16L22 22 M22 16L16 22",search:"M3 10a7 7 0 1 0 14 0 7 7 0 1 0 -14 0 M15 15L21 21"
  };
  if(paths[dataIcon])return <svg {...p} width={size} height={size} viewBox="0 0 24 24" className={className} data-icon={dataIcon} aria-hidden><path d={paths[dataIcon]}/></svg>;
  return (
    <img
      src={`${baseUrl}/ui-icons/vb-modern/${src}`}
      width={size}
      height={size}
      className={className ? `app-icon-asset ${className}` : "app-icon-asset"}
      data-icon={dataIcon}
      alt=""
      aria-hidden
      draggable={false}
    />
  );
}

export function IcoPlus({ size = 15, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="nuevo.gif" dataIcon="new" />;
}

export function IcoFolder({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

/** Chevron para expandir/colapsar; rotar con CSS según estado open. */
export function IcoChevron({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...p} aria-hidden>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function IcoFolderOpen({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <path d="M2 10h20" />
    </svg>
  );
}

export function IcoPerson({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

export function IcoFilter({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

export function IcoPencil({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="editar.gif" dataIcon="edit" />;
}

export function IcoTrash({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="eliminar.gif" dataIcon="delete" />;
}

export function IcoAnular({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="anular.gif" dataIcon="void" />;
}

export function IcoClearFilters({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="limpiar-filtros.gif" dataIcon="clear-filters" />;
}

export function IcoAdjustBalance({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="ajustar-saldo.gif" dataIcon="adjust-balance" />;
}

export function IcoCerrarCaja({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="candado.jpg" dataIcon="cerrar-caja" />;
}

export function IcoApply({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="aplicar.gif" dataIcon="apply" />;
}

export function IcoDownload({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="excel.jpg" dataIcon="excel" />;
}

export function IcoDescargar({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="descargar.gif" dataIcon="download" />;
}

export function IcoUpload({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="subir.gif" dataIcon="upload" />;
}

export function IcoColumns({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="ajustes.gif" dataIcon="settings-columns" />;
}

export function IcoPrevisiones({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="previsiones.gif" dataIcon="previsiones" />;
}

export function IcoArrowLeft({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="volver.gif" dataIcon="back" />;
}

export function IcoSave({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="guardar-registrar.gif" dataIcon="save" />;
}

export function IcoPago({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="pago.gif" dataIcon="payment" />;
}

export function IcoRecalculate({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="recalcular.gif" dataIcon="recalculate" />;
}

export function IcoTransfer({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="transferencia.gif" dataIcon="transfer" />;
}

export function IcoX({ size = 14 }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}

export function IcoCog({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="ajustes.gif" dataIcon="settings" />;
}

export function IcoCheck({ size = 14 }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...p}><polyline points="20 6 9 17 4 12"/></svg>;
}

export function IcoEye({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// ── Sort icons ───────────────────────────────────────────────────────────────

export function IcoSortNone({ size = 11 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p} strokeWidth={2.5}>
      <polyline points="8 9 12 5 16 9"/>
      <polyline points="16 15 12 19 8 15"/>
    </svg>
  );
}

export function IcoSortAsc({ size = 11 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p} strokeWidth={2.5}>
      <polyline points="18 15 12 9 6 15"/>
    </svg>
  );
}

export function IcoSortDesc({ size = 11 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p} strokeWidth={2.5}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}

export function IcoPdf({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="pdf.jpg" dataIcon="pdf" />;
}

export function IcoWhatsApp({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} data-icon="whatsapp" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export function IcoCalendar({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  );
}

export function IcoClock({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function IcoWallet({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
      <line x1="1" y1="10" x2="23" y2="10"/>
      <path d="M17 14h.01"/>
    </svg>
  );
}

export function IcoSearch({ size = 14, className }: IconProps) {
  return <AssetIcon size={size} className={className} src="buscar.gif" dataIcon="search" />;
}

/** Inline component: renders the correct sort icon + styling based on current direction */
export function SortIcon({ dir }: { dir: "asc" | "desc" | null }) {
  return (
    <span className={`sort-icon${dir ? " sort-icon-active" : ""}`}>
      {dir === "asc"  ? <IcoSortAsc />  :
       dir === "desc" ? <IcoSortDesc /> :
                        <IcoSortNone />}
    </span>
  );
}
