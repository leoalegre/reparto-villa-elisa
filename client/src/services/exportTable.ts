export async function exportTable(
  rows: Record<string, string>[],
  title: string,
  format: "PDF" | "Excel",
) {
  if (!rows.length) return;
  if (format === "Excel") {
    const { default: write } = await import("write-excel-file/browser");
    const cells = [
      Object.keys(rows[0]),
      ...rows.map((r) => Object.values(r)),
    ].map((row) => row.map((value) => ({ value, type: String })));
    await write(cells, { sheet: "Datos" }).toFile(title + ".xlsx");
    return;
  }
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape" }),
    headers = Object.keys(rows[0]),
    width = 275 / headers.length;
  let y = 0;
  function line(cells: string[]) {
    const lines = cells.map(
      (v) => doc.splitTextToSize(v, width - 3) as string[],
    );
    const height = Math.max(1, ...lines.map((cell) => cell.length)) * 5 + 3;
    if (y + height > 200) {
      doc.addPage();
      header();
    }
    lines.forEach((text, i) => doc.text(text, 10 + i * width, y));
    y += height;
  }
  function header() {
    doc.setFontSize(15);
    doc.text(title, 10, 15);
    doc.setFontSize(10);
    y = 26;
    line(headers);
  }
  header();
  rows.forEach((row) => line(Object.values(row)));
  doc.save(title + ".pdf");
}
