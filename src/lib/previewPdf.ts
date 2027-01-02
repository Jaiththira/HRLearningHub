import { PDFDocument } from "pdf-lib";

// The editor uses a fixed A4 canvas. Export that same canvas at print resolution
// so browser scaling and PDF coordinate calculations cannot move its contents.
let lastPreview: { snapshot: string; bytes: Uint8Array; imageUrl: string } | null = null;

export function getEditorPreviewImage(snapshot: string): string | null {
  return lastPreview?.snapshot === snapshot ? lastPreview.imageUrl : null;
}

async function imageDataUrl(src: string): Promise<string> {
  if (src.startsWith("data:")) return src;
  const response = await fetch(src);
  if (!response.ok) throw new Error("Could not load a document image.");
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read a document image."));
    reader.readAsDataURL(blob);
  });
}

export async function exportEditorPreview(snapshot: string): Promise<Uint8Array | null> {
  if (typeof document === "undefined") return null;
  const page = document.querySelector<HTMLElement>("[data-document-preview]");
  if (!page) return lastPreview?.snapshot === snapshot ? lastPreview.bytes : null;

  const clone = page.cloneNode(true) as HTMLElement;
  const originals = [page, ...Array.from(page.querySelectorAll<HTMLElement>("*"))];
  const copies = [clone, ...Array.from(clone.querySelectorAll<HTMLElement>("*"))];
  const imageTasks: Promise<void>[] = [];
  originals.forEach((original, index) => {
    let copy = copies[index];
    const computed = getComputedStyle(original);
    for (const property of Array.from(computed)) {
      copy.style.setProperty(property, computed.getPropertyValue(property));
    }
    if (original instanceof HTMLInputElement || original instanceof HTMLTextAreaElement) {
      const text = document.createElement("div");
      text.style.cssText = copy.style.cssText;
      text.textContent = original.value;
      text.style.whiteSpace = original instanceof HTMLTextAreaElement ? "pre-wrap" : "pre";
      // Form controls center their text vertically. A plain div uses a
      // different baseline, which can shift the contact block in the PDF.
      if (original instanceof HTMLInputElement) {
        text.style.display = computed.display === "inline-block" ? "inline-flex" : "flex";
        text.style.alignItems = "center";
        text.style.justifyContent = computed.textAlign === "right" || computed.textAlign === "end"
          ? "flex-end" : computed.textAlign === "center" ? "center" : "flex-start";
        text.style.overflow = "hidden";
      } else {
        text.style.display = "block";
        text.style.overflow = "hidden";
      }
      text.style.textAlign = computed.textAlign;
      text.style.borderColor = "transparent";
      copy.replaceWith(text);
    } else if (original instanceof HTMLImageElement && copy instanceof HTMLImageElement) {
      const imageCopy = copy;
      imageTasks.push(imageDataUrl(original.currentSrc || original.src).then((url) => {
        imageCopy.src = url;
        imageCopy.removeAttribute("srcset");
      }));
    }
    if (original.tagName === "BUTTON" || /drag to|resize/i.test(original.getAttribute("title") || "") ||
        /cursor-(nwse|ew|ns)-resize/.test(original.className?.toString() || "")) {
      copy.remove();
    }
    copy.style.outline = "none";
    copy.style.boxShadow = "none";
    if (original.className?.toString().includes("bg-blue-50")) copy.style.backgroundColor = "transparent";
  });
  await Promise.all(imageTasks);
  clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  Object.assign(clone.style, {
    position: "relative", width: "595px", height: "842px", margin: "0",
    transform: "none", borderRadius: "0", boxShadow: "none",
  });
  const markup = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="595" height="842"><foreignObject width="595" height="842">${markup}</foreignObject></svg>`;
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Could not render the editing preview for PDF export."));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
  const canvas = document.createElement("canvas");
  canvas.width = 1785;
  canvas.height = 2526;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the PDF canvas.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pdf = await PDFDocument.create();
  const imageUrl = canvas.toDataURL("image/png");
  const png = await pdf.embedPng(imageUrl);
  const pdfPage = pdf.addPage([595.28, 841.89]);
  pdfPage.drawImage(png, { x: 0, y: 0, width: 595.28, height: 841.89 });
  const bytes = await pdf.save();
  lastPreview = { snapshot, bytes, imageUrl };
  return bytes;
}
