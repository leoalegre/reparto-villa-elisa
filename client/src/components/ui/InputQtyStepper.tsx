import type { InputImporteArProps } from "./InputImporteAr";
import { InputImporteAr } from "./InputImporteAr";
import styles from "./InputQtyStepper.module.css";

type Props = InputImporteArProps & {
  min?: number;
  step?: number;
};

export function InputQtyStepper({
  value,
  onChange,
  min = 1,
  step = 1,
  disabled,
  ...rest
}: Props) {
  function handleStep(delta: number) {
    const current = value != null && Number.isFinite(value) ? value : 0;
    const next = Math.max(min, current + delta);
    onChange(Math.round(next * 10000) / 10000);
  }

  return (
    <div className={styles.shell}>
      <button
        type="button"
        className={styles.stepBtn}
        onClick={() => handleStep(-step)}
        disabled={disabled}
        tabIndex={-1}
        aria-label="Disminuir cantidad"
      >
        −
      </button>
      <InputImporteAr value={value} onChange={onChange} disabled={disabled} {...rest} />
      <button
        type="button"
        className={styles.stepBtn}
        onClick={() => handleStep(step)}
        disabled={disabled}
        tabIndex={-1}
        aria-label="Aumentar cantidad"
      >
        +
      </button>
    </div>
  );
}
