import type { Color, PDFPage } from "pdf-lib";

const escapeXml = (value: string) => value.replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
}[c] || c));

// Record the same drawing operations used by pdf-lib for a browser-native
// preview. Mobile browsers do not reliably display embedded PDF files.
export function certificateDrawing(native: PDFPage) {
  const { width, height } = native.getSize();
  const shapes: string[] = [];
  const color = (c?: Color) => {
    if (!c || c.type !== "RGB") return "none";
    return `rgb(${c.red * 255},${c.green * 255},${c.blue * 255})`;
  };
  const paint = (o: { color?: Color; borderColor?: Color; borderWidth?: number; opacity?: number }) =>
    `fill="${color(o.color)}" stroke="${color(o.borderColor)}" stroke-width="${o.borderWidth || 0}" opacity="${o.opacity ?? 1}"`;
  const methods = {
    drawRectangle: (o: NonNullable<Parameters<PDFPage["drawRectangle"]>[0]> = {}) => {
      shapes.push(`<rect x="${o.x || 0}" y="${height - (o.y || 0) - (o.height || 0)}" width="${o.width || 0}" height="${o.height || 0}" ${paint(o)}/>`);
      native.drawRectangle(o);
    },
    drawCircle: (o: NonNullable<Parameters<PDFPage["drawCircle"]>[0]> = {}) => {
      shapes.push(`<circle cx="${o.x || 0}" cy="${height - (o.y || 0)}" r="${o.size || 0}" ${paint(o)}/>`);
      native.drawCircle(o);
    },
    drawSvgPath: (path: string, o: Parameters<PDFPage["drawSvgPath"]>[1]) => {
      shapes.push(`<path d="${escapeXml(path)}" transform="translate(${o?.x || 0} ${height - (o?.y || 0)})" ${paint(o || {})}/>`);
      native.drawSvgPath(path, o);
    },
    drawLine: (o: Parameters<PDFPage["drawLine"]>[0]) => {
      shapes.push(`<line x1="${o.start.x}" y1="${height - o.start.y}" x2="${o.end.x}" y2="${height - o.end.y}" stroke="${color(o.color)}" stroke-width="${o.thickness || 1}"/>`);
      native.drawLine(o);
    },
    drawText: (text: string, o: Parameters<PDFPage["drawText"]>[1]) => {
      const fontName = o?.font?.name || "";
      const family = fontName.includes("Times") ? "Times New Roman, serif" : "Helvetica, Arial, sans-serif";
      shapes.push(`<text x="${o?.x || 0}" y="${height - (o?.y || 0)}" font-family="${family}" font-size="${o?.size || 12}" font-weight="${fontName.includes("Bold") ? "bold" : "normal"}" font-style="${fontName.includes("Italic") ? "italic" : "normal"}" fill="${color(o?.color)}">${escapeXml(text)}</text>`);
      native.drawText(text, o);
    },
    drawImage: (image: Parameters<PDFPage["drawImage"]>[0], o: Parameters<PDFPage["drawImage"]>[1]) => {
      shapes.push(`<image href="/hrs-logo.png" x="${o?.x || 0}" y="${height - (o?.y || 0) - (o?.height || 0)}" width="${o?.width || 0}" height="${o?.height || 0}"/>`);
      native.drawImage(image, o);
    },
  };
  const page = new Proxy(native, {
    get(target, key) {
      if (key in methods) return methods[key as keyof typeof methods];
      const value = Reflect.get(target, key);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  return {
    page,
    svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Certificate preview">${shapes.join("")}</svg>`,
  };
}
