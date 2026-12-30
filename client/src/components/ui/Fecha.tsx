import { useEffect, useState } from "react";
import { format, parse, isValid } from "date-fns";
import { es } from "date-fns/locale/es";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarDays, RotateCcw, CalendarCheck } from "lucide-react";
import { Modal } from "../Modal";
import { useCompact } from "./DataTable";
const display = (value: string) => value.split("-").reverse().join("/");
export function Fecha({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [open, show] = useState(false),
    [text, setText] = useState(display(value)),
    [error, setError] = useState(false);
  const mobile = useCompact();
  useEffect(() => {
    setText(display(value));
    setError(false);
  }, [value]);
  const send = (v: string) => {
    setText(display(v));
    onChange(v);
    setError(false);
    show(false);
  };
  const date = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;
  function commit() {
    if (!text) {
      send("");
      return;
    }
    const d = parse(text, "dd/MM/yyyy", new Date());
    if (isValid(d)) send(format(d, "yyyy-MM-dd"));
    else {
      setError(true);
      setText(display(value));
    }
  }
  return (
    <div className="ve-date">
      <label>
        {label}
        <span>
          <input
            disabled={disabled}
            readOnly={mobile}
            value={text}
            placeholder="dd/mm/aaaa"
            maxLength={10}
            aria-invalid={error}
            onChange={(e) => setText(e.target.value)}
            onClick={() => mobile && show(true)}
            onBlur={() => !mobile && commit()}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                mobile ? show(true) : commit();
              }
            }}
          />
        </span>
      </label>
      <button
        type="button"
        disabled={disabled}
        aria-label={"Calendario de " + label}
        onClick={() => show(true)}
      >
        <CalendarDays size={17} />
      </button>
      {error && (
        <small role="alert">Fecha inválida. Se conservó la anterior.</small>
      )}
      {open && (
        <Modal
          open
          compact
          mobileCentered
          title={label}
          onClose={() => show(false)}
        >
          <div className="ve-calendar">
            <DayPicker
              mode="single"
              locale={es}
              selected={date}
              defaultMonth={date}
              onSelect={(v) => v && send(format(v, "yyyy-MM-dd"))}
            />
            <div className="wb-row">
              <button onClick={() => send("")}>
                <RotateCcw size={15} /> Limpiar
              </button>
              <button onClick={() => send(format(new Date(), "yyyy-MM-dd"))}>
                <CalendarCheck size={15} /> Hoy
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
