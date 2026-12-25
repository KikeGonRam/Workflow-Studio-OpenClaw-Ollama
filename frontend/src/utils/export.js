import jsPDF from "jspdf";

const PAGE_BOTTOM = 270;
const MARGIN = 20;
const TEXT_WIDTH = 170;

const fileName = (strategy, extension) => `estrategia_${strategy.id.slice(0, 8)}.${extension}`;

/** Descarga la estrategia en PDF. Los renglones largos se parten para que no se corten. */
export function exportPDF(strategy) {
  const doc = new jsPDF();
  const lines = [
    `Reto: ${strategy.challenge}`,
    `Audiencia: ${strategy.audience}`,
    `Tono: ${strategy.tone}`,
    `Fecha: ${new Date(strategy.created_at).toLocaleDateString("es-ES")}`,
    "",
    "PROPUESTA:",
    ...strategy.response.split("\n"),
  ];

  let y = MARGIN;
  doc.setFontSize(16);
  doc.text(`Estrategia: ${strategy.audience}`, MARGIN, y);
  y += 15;

  doc.setFontSize(11);
  for (const line of lines.flatMap((text) => doc.splitTextToSize(text, TEXT_WIDTH))) {
    if (y > PAGE_BOTTOM) {
      doc.addPage();
      y = MARGIN;
    }
    doc.text(line, MARGIN, y);
    y += 6;
  }
  doc.save(fileName(strategy, "pdf"));
}

export function exportJSON(strategy) {
  const blob = new Blob([JSON.stringify(strategy, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName(strategy, "json");
  link.click();
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch((err) => console.error("No se pudo copiar:", err));
}
