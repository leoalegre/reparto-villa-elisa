import type { HistorialSummaryDisplayItem } from "../../utils/historialSummaries";
import styles from "./HistorialSummariesBar.module.css";

export type HistorialSummariesBarProps = {
  items: HistorialSummaryDisplayItem[];
  loading?: boolean;
  meta?: string;
};

export function HistorialSummariesBar({ items, loading = false, meta }: HistorialSummariesBarProps) {
  if (!loading && items.length === 0 && !meta) return null;

  return (
    <div className={styles.bar} role="region" aria-label="Totales del listado">
      {meta ? <div className={styles.meta}>{meta}</div> : null}
      {loading ? (
        <p className={styles.loading}>Calculando totales...</p>
      ) : (
        <div className={styles.chips}>
          {items.map((item) => (
            <div key={item.label} className={styles.chip}>
              <span className={[styles.chipLabel, item.valueClassName].filter(Boolean).join(" ")}>
                {item.label}
              </span>
              <span className={[styles.chipValue, item.valueClassName].filter(Boolean).join(" ")}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
