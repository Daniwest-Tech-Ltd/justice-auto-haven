import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const BRAND = "JUSTICE ULTIMATE AUTOMOBILES";

export async function exportMarketPdf(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: "#f8fafc", logging: false, onclone: (document) => document.querySelectorAll<HTMLElement>("[data-pdf-ignore]").forEach((node) => { node.style.display = "none"; }) });
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth(); const pageHeight = pdf.internal.pageSize.getHeight(); const margin = 10; const contentWidth = pageWidth - margin * 2;
  const pixelsPerMillimetre = canvas.width / contentWidth; const pageCanvasHeight = Math.floor((pageHeight - 24) * pixelsPerMillimetre); const totalPages = Math.ceil(canvas.height / pageCanvasHeight);
  for (let page = 0; page < totalPages; page += 1) {
    if (page > 0) pdf.addPage();
    const sourceY = page * pageCanvasHeight; const sourceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY); const pageCanvas = document.createElement("canvas"); pageCanvas.width = canvas.width; pageCanvas.height = sourceHeight;
    const context = pageCanvas.getContext("2d"); if (!context) throw new Error("Could not prepare the PDF page."); context.fillStyle = "#f8fafc"; context.fillRect(0, 0, pageCanvas.width, pageCanvas.height); context.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);
    pdf.addImage(pageCanvas.toDataURL("image/jpeg", 0.94), "JPEG", margin, 8, contentWidth, sourceHeight / pixelsPerMillimetre, undefined, "FAST");
    pdf.setTextColor(208, 170, 55); pdf.setFontSize(22); pdf.text(BRAND, pageWidth / 2, pageHeight / 2, { align: "center", angle: 45 });
    pdf.setTextColor(71, 85, 105); pdf.setFontSize(8); pdf.text(`${BRAND} | Market Intelligence Report | Generated ${new Date().toLocaleDateString("en-KE")}`, margin, pageHeight - 7); pdf.text(`© ${new Date().getFullYear()} ${BRAND}. All rights reserved.`, pageWidth / 2, pageHeight - 7, { align: "center" }); pdf.text(`Page ${page + 1} of ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: "right" });
  }
  pdf.save(filename);
}
