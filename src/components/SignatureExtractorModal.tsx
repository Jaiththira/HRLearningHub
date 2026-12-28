"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Crop, FileUp, Sparkles, X } from "lucide-react";

interface SignatureExtractorModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (transparentPngDataUrl: string) => void;
}

interface CropRect {
  x: number; // percentage 0-100
  y: number;
  w: number;
  h: number;
}

export function SignatureExtractorModal({
  open,
  onClose,
  onApply,
}: SignatureExtractorModalProps) {
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(210);
  const [crop, setCrop] = useState<CropRect>({ x: 15, y: 55, w: 70, h: 25 });
  const [extractedUrl, setExtractedUrl] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      setLoadingPdf(true);
      try {
        const arrayBuffer = await file.arrayBuffer();
        const dynamicImport = new Function("url", "return import(url)") as (
          url: string
        ) => Promise<{
          GlobalWorkerOptions: { workerSrc: string };
          getDocument: (src: { data: ArrayBuffer }) => {
            promise: Promise<{
              getPage: (num: number) => Promise<{
                getViewport: (opts: { scale: number }) => {
                  width: number;
                  height: number;
                };
                render: (opts: {
                  canvasContext: CanvasRenderingContext2D;
                  viewport: { width: number; height: number };
                }) => { promise: Promise<void> };
              }>;
            }>;
          };
        }>;
        const pdfjsLib = await dynamicImport(
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.min.mjs"
        );
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");
        await page.render({ canvasContext: ctx, viewport }).promise;
        setSourceDataUrl(canvas.toDataURL("image/png"));
      } catch (err) {
        setError(
          err instanceof Error
            ? `Could not render PDF: ${err.message}`
            : "Could not render PDF. Try uploading a PNG or JPG."
        );
      } finally {
        setLoadingPdf(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSourceDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Extract & remove paper background whenever source, crop, or threshold changes
  useEffect(() => {
    if (!sourceDataUrl || !imgRef.current) return;
    const img = imgRef.current;

    const process = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      const sx = Math.round((crop.x / 100) * img.naturalWidth);
      const sy = Math.round((crop.y / 100) * img.naturalHeight);
      const sw = Math.max(10, Math.round((crop.w / 100) * img.naturalWidth));
      const sh = Math.max(10, Math.round((crop.h / 100) * img.naturalHeight));

      const canvas = document.createElement("canvas");
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const imageData = ctx.getImageData(0, 0, sw, sh);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        if (luminance > threshold) {
          data[i + 3] = 0; // transparent paper background
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setExtractedUrl(canvas.toDataURL("image/png"));
    };

    if (img.complete) {
      process();
    } else {
      img.onload = process;
    }
  }, [sourceDataUrl, crop, threshold]);

  const startCropDrag = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const startX = ((e.clientX - rect.left) / rect.width) * 100;
    const startY = ((e.clientY - rect.top) / rect.height) * 100;

    const onMouseMove = (ev: MouseEvent) => {
      const curX = Math.max(
        0,
        Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100)
      );
      const curY = Math.max(
        0,
        Math.min(100, ((ev.clientY - rect.top) / rect.height) * 100)
      );
      setCrop({
        x: Math.min(startX, curX),
        y: Math.min(startY, curY),
        w: Math.max(5, Math.abs(curX - startX)),
        h: Math.max(5, Math.abs(curY - startY)),
      });
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-[#172033]">
              Scan &amp; Extract HR Signature
            </h3>
            <p className="text-xs text-slate-500">
              Upload a scanned PDF, PNG, or JPG, drag to select the signature,
              and remove the paper background.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
            <FileUp className="w-4 h-4" />
            Upload Scanned PDF / PNG / JPG
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {sourceDataUrl && (
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Paper Removal Threshold ({threshold})</span>
              <input
                type="range"
                min={120}
                max={250}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-28 accent-[#2563EB]"
              />
            </label>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">
            {error}
          </div>
        )}

        {loadingPdf && (
          <div className="p-8 text-center text-sm text-slate-500">
            Rendering PDF page...
          </div>
        )}

        {sourceDataUrl && !loadingPdf && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                <Crop className="w-3.5 h-3.5 text-[#2563EB]" />
                Drag on the document to crop signature
              </div>
              <div
                ref={containerRef}
                onMouseDown={startCropDrag}
                className="relative border border-slate-200 rounded-xl overflow-hidden cursor-crosshair select-none bg-slate-50"
              >
                <img
                  ref={imgRef}
                  src={sourceDataUrl}
                  alt="Uploaded document"
                  className="w-full h-auto block pointer-events-none"
                />
                <div
                  style={{
                    left: `${crop.x}%`,
                    top: `${crop.y}%`,
                    width: `${crop.w}%`,
                    height: `${crop.h}%`,
                  }}
                  className="absolute border-2 border-[#2563EB] bg-blue-500/15 pointer-events-none"
                />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                Extracted Transparent Signature Preview
              </div>
              <div
                className="flex-1 min-h-[160px] rounded-xl border border-slate-200 flex items-center justify-center p-4"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                }}
              >
                {extractedUrl ? (
                  <img
                    src={extractedUrl}
                    alt="Extracted Signature"
                    className="max-h-36 w-auto object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-400">
                    Select signature area
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!extractedUrl}
            onClick={() => {
              if (extractedUrl) {
                onApply(extractedUrl);
                onClose();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Check className="w-3.5 h-3.5" />
            Use Extracted Signature
          </button>
        </div>
      </div>
    </div>
  );
}
