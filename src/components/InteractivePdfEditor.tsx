"use client";

import React, { useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Eye,
  FileText,
  LayoutTemplate,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  Sliders,
  Trash2,
  Upload,
} from "lucide-react";
import {
  DocumentFields,
  DocumentType,
  PdfAlignment,
  PdfLayoutSettings,
} from "@/types/hr";
import { SignatureExtractorModal } from "@/components/SignatureExtractorModal";
import { TemplateGalleryModal } from "@/components/TemplateGalleryModal";

type SelectableSection =
  | "header"
  | "logo"
  | "title"
  | "recipient"
  | "body"
  | "signature"
  | "page"
  | null;

const DOC_TITLES: Record<DocumentType, string> = {
  offer: "JOB OFFER LETTER",
  appointment: "APPOINTMENT LETTER",
  confirmation: "CONFIRMATION LETTER",
  promotion: "PROMOTION LETTER",
  relieving: "RELIEVING LETTER",
  experience: "EXPERIENCE CERTIFICATE",
};

interface InteractivePdfEditorProps {
  fields: DocumentFields;
  layout: PdfLayoutSettings;
  updateField: <K extends keyof DocumentFields>(
    key: K,
    value: DocumentFields[K]
  ) => void;
  updateLayout: <K extends keyof PdfLayoutSettings>(
    key: K,
    value: PdfLayoutSettings[K]
  ) => void;
  resetLayout: () => void;
  handleImageUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "customLogoDataUrl" | "customSignatureDataUrl"
  ) => void;
  pdfUrl: string | null;
  generating: boolean;
  pdfError: string | null;
  hasPendingChanges: boolean;
  onUpdatePreview: () => void;
}

export function InteractivePdfEditor({
  fields,
  layout,
  updateField,
  updateLayout,
  resetLayout,
  handleImageUpload,
  pdfUrl,
  generating,
  pdfError,
  hasPendingChanges,
  onUpdatePreview,
}: InteractivePdfEditorProps) {
  const [mode, setMode] = useState<"interactive" | "pdf">("interactive");
  const [selected, setSelected] = useState<SelectableSection>(null);
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  const startDrag = (
    e: React.MouseEvent,
    type: "move-logo" | "resize-logo" | "move-sig" | "resize-sig"
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const initLogoX = layout.logoOffsetX;
    const initLogoY = layout.logoOffsetY;
    const initLogoSize = layout.logoSize;
    const initSigX = layout.signatureOffsetX;
    const initSigY = layout.signatureOffsetY;
    const initSigSize = layout.signatureSize;

    const onMouseMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (type === "move-logo") {
        updateLayout("logoOffsetX", Math.max(-60, Math.min(80, initLogoX + dx)));
        updateLayout("logoOffsetY", Math.max(-40, Math.min(40, initLogoY - dy)));
      } else if (type === "resize-logo") {
        updateLayout("logoSize", Math.max(28, Math.min(110, initLogoSize + dx)));
      } else if (type === "move-sig") {
        updateLayout(
          "signatureOffsetX",
          Math.max(-80, Math.min(80, initSigX + dx))
        );
        updateLayout(
          "signatureOffsetY",
          Math.max(-30, Math.min(80, initSigY - dy))
        );
      } else if (type === "resize-sig") {
        updateLayout(
          "signatureSize",
          Math.max(50, Math.min(150, initSigSize + dx))
        );
      }
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const renderAlignButtons = (
    key:
      | "logoAlign"
      | "titleAlign"
      | "recipientAlign"
      | "bodyAlign"
      | "signatureAlign"
  ) => (
    <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5">
      {(
        [
          ["left", AlignLeft],
          ["center", AlignCenter],
          ["right", AlignRight],
        ] as const
      ).map(([align, Icon]) => (
        <button
          key={align}
          type="button"
          onClick={() => updateLayout(key, align as PdfAlignment)}
          title={`Align ${align}`}
          className={`p-1 rounded-md transition-colors ${
            layout[key] === align
              ? "bg-[#2563EB] text-white"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  );

  const alignClass = (align: PdfAlignment) =>
    align === "center"
      ? "text-center items-center"
      : align === "right"
        ? "text-right items-end"
        : "text-left items-start";

  const logoSrc = layout.customLogoDataUrl || "/hrs-logo.png";

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col min-h-[720px] xl:min-h-0 xl:h-full xl:overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#172033]">
          <FileText className="w-4 h-4 text-[#2563EB]" />
          <span>Live PDF Preview</span>
          {hasPendingChanges ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
              Preview has pending changes
            </span>
          ) : (
            pdfUrl && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                Preview up to date
              </span>
            )
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUpdatePreview}
            disabled={!hasPendingChanges || generating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? "animate-spin" : ""}`} />
            {generating ? "Updating..." : "Update PDF Preview"}
          </button>
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-[#2563EB]" />
            Templates
          </button>
          <button
            type="button"
            onClick={() =>
              setSelected((prev) => (prev === "page" ? null : "page"))
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              selected === "page"
                ? "bg-[#2563EB] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Margins &amp; Spacing
          </button>
          <button
            type="button"
            onClick={resetLayout}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setMode("interactive")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                mode === "interactive"
                  ? "bg-white text-[#172033] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("pdf")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                mode === "pdf"
                  ? "bg-white text-[#172033] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              PDF
            </button>
          </div>
        </div>
      </div>

      {/* Contextual Floating Toolbar for Selected Element */}
      {mode === "interactive" && selected && (
        <div className="mb-3 p-2.5 rounded-xl bg-slate-50 border border-blue-200 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold uppercase tracking-wider text-[10px] text-[#2563EB]">
            {selected === "page" ? "Page Margins & Spacing" : `${selected} selected`}
          </span>

          {selected === "header" && (
            <>
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5">
                {(
                  [
                    ["left", AlignLeft],
                    ["center", AlignCenter],
                    ["right", AlignRight],
                  ] as const
                ).map(([align, Icon]) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => updateLayout("headerAlign", align)}
                    title={`Align header ${align}`}
                    className={`p-1 rounded-md transition-colors ${
                      (layout.headerAlign || "left") === align
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </>
          )}

          {selected === "logo" && (
            <>
              {renderAlignButtons("logoAlign")}
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Size</span>
                <input
                  type="range"
                  min={28}
                  max={110}
                  value={layout.logoSize}
                  onChange={(e) =>
                    updateLayout("logoSize", Number(e.target.value))
                  }
                  className="w-20 accent-[#2563EB]"
                />
              </label>
              <label className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-[#2563EB] font-semibold cursor-pointer hover:bg-blue-200">
                <Upload className="w-3 h-3" />
                Replace
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, "customLogoDataUrl")}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  updateLayout("customLogoDataUrl", null);
                  updateLayout("hideLogo", !layout.hideLogo);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-200 text-slate-700 font-semibold hover:bg-slate-300"
              >
                <Trash2 className="w-3 h-3" />
                {layout.hideLogo ? "Show" : "Remove"}
              </button>
            </>
          )}

          {selected === "title" && (
            <>
              {renderAlignButtons("titleAlign")}
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Section Gap</span>
                <input
                  type="range"
                  min={8}
                  max={36}
                  value={layout.sectionSpacing}
                  onChange={(e) =>
                    updateLayout("sectionSpacing", Number(e.target.value))
                  }
                  className="w-20 accent-[#2563EB]"
                />
              </label>
            </>
          )}

          {selected === "recipient" && (
            <>
              {renderAlignButtons("recipientAlign")}
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Line Spacing</span>
                <input
                  type="range"
                  min={10}
                  max={22}
                  value={layout.lineSpacing}
                  onChange={(e) =>
                    updateLayout("lineSpacing", Number(e.target.value))
                  }
                  className="w-20 accent-[#2563EB]"
                />
              </label>
            </>
          )}

          {selected === "body" && (
            <>
              {renderAlignButtons("bodyAlign")}
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Line</span>
                <input
                  type="range"
                  min={10}
                  max={22}
                  value={layout.lineSpacing}
                  onChange={(e) =>
                    updateLayout("lineSpacing", Number(e.target.value))
                  }
                  className="w-16 accent-[#2563EB]"
                />
              </label>
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Paragraph</span>
                <input
                  type="range"
                  min={8}
                  max={28}
                  value={layout.paragraphSpacing}
                  onChange={(e) =>
                    updateLayout("paragraphSpacing", Number(e.target.value))
                  }
                  className="w-16 accent-[#2563EB]"
                />
              </label>
            </>
          )}

          {selected === "signature" && (
            <>
              {renderAlignButtons("signatureAlign")}
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Size</span>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={layout.signatureSize}
                  onChange={(e) =>
                    updateLayout("signatureSize", Number(e.target.value))
                  }
                  className="w-20 accent-[#2563EB]"
                />
              </label>
              <button
                type="button"
                onClick={() => setSigModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-100 text-[#2563EB] font-semibold hover:bg-blue-200"
              >
                <Upload className="w-3 h-3" />
                {layout.customSignatureDataUrl ? "Rescan / Replace" : "Scan / Upload Signature"}
              </button>
              {layout.customSignatureDataUrl && (
                <button
                  type="button"
                  onClick={() => updateLayout("customSignatureDataUrl", null)}
                  className="px-2 py-1 rounded bg-slate-200 text-slate-700 font-semibold hover:bg-slate-300"
                >
                  Remove
                </button>
              )}
            </>
          )}

          {selected === "page" && (
            <div className="w-full space-y-2 pt-1">
              <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-700">
                  Overall Page Alignment
                </span>
                <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5">
                  {(
                    [
                      ["left", AlignLeft],
                      ["center", AlignCenter],
                      ["right", AlignRight],
                    ] as const
                  ).map(([align, Icon]) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => {
                        updateLayout("headerAlign", align);
                        updateLayout("logoAlign", align);
                        updateLayout("titleAlign", align);
                        updateLayout("recipientAlign", align);
                        updateLayout("bodyAlign", align);
                        updateLayout("signatureAlign", align);
                      }}
                      title={`Align all ${align}`}
                      className="p-1 rounded-md text-slate-600 hover:bg-[#2563EB] hover:text-white transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ["marginTop", "Top", 30, 120],
                  ["marginBottom", "Bottom", 30, 120],
                  ["marginLeft", "Left", 30, 100],
                  ["marginRight", "Right", 30, 100],
                  ["sectionSpacing", "Section", 8, 36],
                  ["lineSpacing", "Line", 10, 22],
                  ["paragraphSpacing", "Paragraph", 8, 28],
                ] as const
              ).map(([key, label, min, max]) => (
                <label
                  key={key}
                  className="flex flex-col text-[10px] text-slate-600"
                >
                  <span className="flex justify-between">
                    <span>{label}</span>
                    <span className="font-mono">{layout[key]}pt</span>
                  </span>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    value={layout[key]}
                    onChange={(e) => updateLayout(key, Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </label>
              ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Preview Area */}
      {mode === "pdf" ? (
        pdfError ? (
          <div className="flex-1 flex items-center justify-center text-sm text-rose-600 p-4 text-center">
            {pdfError}
          </div>
        ) : pdfUrl ? (
          <iframe
            src={pdfUrl}
            title="HR Document PDF Preview"
            className="w-full flex-1 min-h-[500px] xl:min-h-0 rounded-xl border border-slate-200 bg-slate-50"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
            Generating PDF preview...
          </div>
        )
      ) : (
        <div
          className="flex-1 min-h-0 overflow-y-auto bg-slate-100 rounded-xl p-4 flex justify-center items-start"
          onClick={() => setSelected(null)}
        >
          {/* Interactive A4 Page */}
          <div
            ref={pageRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[595px] aspect-[595/842] bg-white shadow-md rounded-sm overflow-hidden select-none text-[#1C2438]"
            style={{
              paddingTop: `${layout.marginTop * 0.75}px`,
              paddingBottom: `${layout.marginBottom * 0.75}px`,
              paddingLeft: `${layout.marginLeft * 0.75}px`,
              paddingRight: `${layout.marginRight * 0.75}px`,
            }}
          >
            {/* Background: Custom Template or Decorative Blue Waves */}
            {layout.templateId === "custom" && layout.customTemplateDataUrl ? (
              <img
                src={layout.customTemplateDataUrl}
                alt="Custom Letterhead Background"
                className="absolute inset-0 z-0 w-full h-full object-fill pointer-events-none"
              />
            ) : (
              <svg
                viewBox="0 0 595 130"
                className="absolute top-0 right-0 w-full pointer-events-none"
              >
                <path
                  d="M 320 0 C 410 14 505 58 595 124 L 595 0 Z"
                  fill="#D9E8FA"
                  opacity="0.75"
                />
                <path
                  d="M 395 0 C 460 22 530 60 595 100 L 595 0 Z"
                  fill="#619EEB"
                  opacity="0.85"
                />
                <path
                  d="M 460 0 C 512 24 556 54 595 76 L 595 0 Z"
                  fill="#172554"
                />
              </svg>
            )}

            {/* Header: Logo + Company Info */}
            <div
              onClick={() => setSelected("header")}
              className={`relative z-10 flex items-start justify-between gap-2 cursor-pointer rounded-lg p-1 transition-shadow ${
                selected === "header"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{ lineHeight: `${layout.headerLineSpacing || 12}px` }}
            >
              <div className="flex items-start gap-2.5 flex-1">
                {!layout.hideLogo && (
                  <div
                    onClick={() => setSelected("logo")}
                    onMouseDown={(e) => startDrag(e, "move-logo")}
                    style={{
                      width: `${layout.logoSize * 0.85}px`,
                      transform: `translate(${layout.logoOffsetX * 0.75}px, ${-layout.logoOffsetY * 0.75}px)`,
                    }}
                    className={`relative shrink-0 cursor-move rounded p-0.5 transition-shadow ${
                      selected === "logo"
                        ? "ring-2 ring-[#2563EB] bg-blue-50/40"
                        : "hover:ring-1 hover:ring-blue-300"
                    }`}
                  >
                    <img
                      src={logoSrc}
                      alt="Company Logo"
                      className="w-full h-auto object-contain pointer-events-none"
                    />
                    {selected === "header" && (
            <>
              <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5">
                {(
                  [
                    ["left", AlignLeft],
                    ["center", AlignCenter],
                    ["right", AlignRight],
                  ] as const
                ).map(([align, Icon]) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => updateLayout("headerAlign", align)}
                    title={`Align header ${align}`}
                    className={`p-1 rounded-md transition-colors ${
                      (layout.headerAlign || "left") === align
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </>
          )}

          {selected === "logo" && (
                      <div
                        onMouseDown={(e) => startDrag(e, "resize-logo")}
                        title="Drag to resize"
                        className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#2563EB] border border-white rounded-xs cursor-nwse-resize"
                      />
                    )}
                  </div>
                )}

                <div
                  className={`min-w-0 flex-1 flex flex-col ${alignClass(
                    layout.headerAlign || "left"
                  )}`}
                >
                  <input
                    type="text"
                    value={fields.companyName}
                    onChange={(e) => updateField("companyName", e.target.value)}
                    className={`w-full font-bold text-sm text-[#172554] uppercase bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none ${
                      layout.headerAlign === "center"
                        ? "text-center"
                        : layout.headerAlign === "right"
                          ? "text-right"
                          : "text-left"
                    }`}
                  />
                  <input
                    type="text"
                    value={fields.companyWebsite}
                    onChange={(e) =>
                      updateField("companyWebsite", e.target.value)
                    }
                    className={`w-full text-[10px] text-slate-500 bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none ${
                      layout.headerAlign === "center"
                        ? "text-center"
                        : layout.headerAlign === "right"
                          ? "text-right"
                          : "text-left"
                    }`}
                  />
                </div>
              </div>

              <div className="text-right text-[9px] text-slate-700 pt-7 shrink-0 w-[165px]">
                <input
                  type="text"
                  value={fields.companyPhone}
                  onChange={(e) => updateField("companyPhone", e.target.value)}
                  className="w-full text-right bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={fields.companyEmail}
                  onChange={(e) => updateField("companyEmail", e.target.value)}
                  className="w-full text-right bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={fields.companyAddress}
                  onChange={(e) => updateField("companyAddress", e.target.value)}
                  className="w-full text-right bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Divider */}
            <div
              className="relative z-10 mt-3 mb-4 border-t-2"
              style={{ borderColor: fields.brandColor || "#2563EB" }}
            />

            {/* Title */}
            <div
              onClick={() => setSelected("title")}
              className={`relative z-10 cursor-pointer rounded px-1 py-0.5 ${alignClass(
                layout.titleAlign
              )} ${
                selected === "title"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{ marginBottom: `${layout.sectionSpacing * 0.7}px` }}
            >
              <h3
                className="text-base font-bold tracking-wide"
                style={{ color: fields.brandColor || "#2563EB" }}
              >
                {DOC_TITLES[fields.docType]}
              </h3>
            </div>

            {/* Recipient + Date */}
            <div
              onClick={() => setSelected("recipient")}
              className={`relative z-10 cursor-pointer rounded p-1 flex justify-between items-start gap-2 ${
                selected === "recipient"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{ marginBottom: `${layout.sectionSpacing * 0.7}px` }}
            >
              <div
                className={`flex-1 flex flex-col ${alignClass(
                  layout.recipientAlign
                )}`}
                style={{ lineHeight: `${layout.lineSpacing}px` }}
              >
                <span className="text-[10px] font-bold">To:</span>
                <input
                  type="text"
                  value={fields.candidateName}
                  onChange={(e) => updateField("candidateName", e.target.value)}
                  className="text-[10px] bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none w-full"
                />
                <input
                  type="text"
                  value={fields.candidateAddress}
                  onChange={(e) =>
                    updateField("candidateAddress", e.target.value)
                  }
                  className="text-[9px] text-slate-500 bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none w-full"
                />
                <input
                  type="text"
                  value={fields.candidateEmail}
                  onChange={(e) =>
                    updateField("candidateEmail", e.target.value)
                  }
                  className="text-[9px] text-slate-500 bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none w-full"
                />
              </div>
              <span className="text-[10px] text-slate-700 shrink-0">
                {fields.issueDate}
              </span>
            </div>

            {/* Body */}
            <div
              onClick={() => setSelected("body")}
              className={`relative z-10 cursor-pointer rounded p-1 flex flex-col ${alignClass(
                layout.bodyAlign
              )} ${
                selected === "body"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{
                lineHeight: `${layout.lineSpacing}px`,
                gap: `${layout.paragraphSpacing * 0.45}px`,
              }}
            >
              <input
                type="text"
                value={fields.salutationText}
                onChange={(e) => updateField("salutationText", e.target.value)}
                className="w-full text-[10px] font-bold bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
              />
              <textarea
                rows={2}
                value={fields.openingParagraph}
                onChange={(e) =>
                  updateField("openingParagraph", e.target.value)
                }
                className="w-full text-[10px] bg-transparent border border-transparent focus:border-blue-400 focus:outline-none resize-none"
              />
              <input
                type="text"
                value={fields.sectionHeading}
                onChange={(e) => updateField("sectionHeading", e.target.value)}
                className="w-full text-[10px] font-bold bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
              />
              <div className="text-[9.5px] text-slate-700 pl-3 space-y-0.5">
                {fields.docType === "offer" && (
                  <>
                    <div>• Offered Position: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Joining Date: {fields.joiningDate}</div>
                    <div>• Work Location: {fields.workLocation}</div>
                    <div>• Salary: {fields.salary}</div>
                    <div>• Acceptance Deadline: {fields.offerDeadline}</div>
                  </>
                )}
                {fields.docType === "appointment" && (
                  <>
                    <div>• Designation: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Employment Type: {fields.employmentType}</div>
                    <div>• Joining Date: {fields.joiningDate}</div>
                    <div>• Probation Period: {fields.probationPeriod}</div>
                    <div>• Compensation: {fields.salary}</div>
                  </>
                )}
                {fields.docType === "confirmation" && (
                  <>
                    <div>• Confirmed Role: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Confirmation Date: {fields.confirmationDate}</div>
                    <div>• Reporting Manager: {fields.managerName}</div>
                  </>
                )}
                {fields.docType === "promotion" && (
                  <>
                    <div>• Previous Role: {fields.previousJobTitle}</div>
                    <div>• New Role: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Effective Date: {fields.joiningDate}</div>
                    <div>• Revised Compensation: {fields.salary}</div>
                  </>
                )}
                {fields.docType === "relieving" && (
                  <>
                    <div>• Last Held Role: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Date of Joining: {fields.joiningDate}</div>
                    <div>• Last Working Date: {fields.lastWorkingDate}</div>
                    <div>• Handover Status: {fields.handoverDetails}</div>
                  </>
                )}
                {fields.docType === "experience" && (
                  <>
                    <div>• Designation: {fields.jobTitle}</div>
                    <div>• Department: {fields.department}</div>
                    <div>• Tenure: {fields.joiningDate} to {fields.lastWorkingDate}</div>
                    <div>• Reporting Manager: {fields.managerName}</div>
                  </>
                )}
              </div>
              <textarea
                rows={2}
                value={fields.detailsSummary}
                onChange={(e) => updateField("detailsSummary", e.target.value)}
                className="w-full text-[10px] bg-transparent border border-transparent focus:border-blue-400 focus:outline-none resize-none"
              />
              {fields.customNotes && (
                <div className="text-[9.5px] text-slate-500">
                  Note: {fields.customNotes}
                </div>
              )}
            </div>

            {/* HR Signature Block */}
            <div
              onClick={() => setSelected("signature")}
              onMouseDown={(e) => startDrag(e, "move-sig")}
              style={{
                transform: `translate(${layout.signatureOffsetX * 0.75}px, ${-layout.signatureOffsetY * 0.75}px)`,
              }}
              className={`relative z-10 mt-6 flex flex-col cursor-move rounded p-1.5 ${alignClass(
                layout.signatureAlign
              )} ${
                selected === "signature"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
            >
              <span className="text-[10px] font-bold mb-1">Sincerely,</span>
              {layout.customSignatureDataUrl ? (
                <img
                  src={layout.customSignatureDataUrl}
                  alt="HR Signature"
                  style={{ width: `${layout.signatureSize * 0.75}px` }}
                  className="h-auto max-h-9 object-contain pointer-events-none mb-1"
                />
              ) : (
                <svg
                  viewBox="0 0 100 30"
                  style={{ width: `${layout.signatureSize * 0.75}px` }}
                  className="h-7 pointer-events-none"
                >
                  <path
                    d="M 4 22 C 12 4 26 2 22 18 C 18 30 34 24 42 14 C 48 6 54 18 62 15 C 70 12 78 18 92 12"
                    fill="none"
                    stroke="#172554"
                    strokeWidth="2"
                  />
                </svg>
              )}
              <div className="w-36 border-t border-slate-400 pt-1">
                <input
                  type="text"
                  value={fields.signatoryName}
                  onChange={(e) => updateField("signatoryName", e.target.value)}
                  className="w-full text-[10px] font-bold bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={fields.signatoryTitle}
                  onChange={(e) =>
                    updateField("signatoryTitle", e.target.value)
                  }
                  className="w-full text-[9px] text-slate-500 bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
              </div>
              {selected === "signature" && (
                <div
                  onMouseDown={(e) => startDrag(e, "resize-sig")}
                  title="Drag to resize signature"
                  className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#2563EB] border border-white rounded-xs cursor-nwse-resize"
                />
              )}
            </div>
          </div>
        </div>
      )}
      <SignatureExtractorModal
        open={sigModalOpen}
        onClose={() => setSigModalOpen(false)}
        onApply={(dataUrl) => updateLayout("customSignatureDataUrl", dataUrl)}
      />

      <TemplateGalleryModal
        open={templateModalOpen}
        selectedTemplate={layout.templateId || "blue-wave"}
        customTemplateDataUrl={layout.customTemplateDataUrl}
        onSelect={(tplId) => updateLayout("templateId", tplId)}
        onUploadCustomTemplate={(dataUrl) => {
          updateLayout("customTemplateDataUrl", dataUrl);
          setMode("interactive");
        }}
        onClose={() => setTemplateModalOpen(false)}
      />
    </div>
  );
}
