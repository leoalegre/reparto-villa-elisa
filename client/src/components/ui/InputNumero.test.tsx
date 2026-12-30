import { fireEvent, render } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { InputNumero } from "./InputNumero";
import { InputImporteAr } from "./InputImporteAr";


describe("InputNumero allowZero", () => {
  test("sin allowZero, 0 queda null al desenfocar", () => {
    const onChange = vi.fn();
    const { container } = render(<InputNumero value={null} onChange={onChange} />);
    const input = container.querySelector("input")!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  test("con allowZero, 0 se conserva al desenfocar", () => {
    const onChange = vi.fn();
    const { container } = render(<InputNumero value={null} onChange={onChange} allowZero />);
    const input = container.querySelector("input")!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

describe("InputImporteAr allowZero", () => {
  test("sin allowZero, 0 queda null al desenfocar", () => {
    const onChange = vi.fn();
    const { container } = render(<InputImporteAr value={null} onChange={onChange} />);
    const input = container.querySelector("input")!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  test("con allowZero, 0 se conserva al desenfocar", () => {
    const onChange = vi.fn();
    const { container } = render(<InputImporteAr value={null} onChange={onChange} allowZero />);
    const input = container.querySelector("input")!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  test("al borrar todo con foco no restaura el valor del sistema", () => {
    const onChange = vi.fn();
    const { container } = render(<InputImporteAr value={1500} onChange={onChange} />);
    const input = container.querySelector("input")!;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toHaveValue("");
    fireEvent.change(input, { target: { value: "2000" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(2000);
  });
});
