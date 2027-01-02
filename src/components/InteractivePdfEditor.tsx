"use client";

import React, { useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Download,
  Expand,
  Eye,
  FileText,
  LayoutTemplate,
  Maximize2,
  Minimize2,
  MousePointerClick,
  Move,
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

import { DEFAULT_HEADER_ELEMENT_STYLES, type HeaderElementKey, type HeaderElementStyle } from "@/types/hr";

const HEADER_ELEMENT_LABELS: { key: HeaderElementKey; label: string }[] = [
  { key: "companyName", label: "Name" },
  { key: "companyWebsite", label: "Website" },
  { key: "companyPhone", label: "Phone" },
  { key: "companyEmail", label: "Email" },
  { key: "companyAddress", label: "Address" },
];

type SelectableSection =
  | "header"
  | "logo"
  | "title"
  | "recipient"
  | "body"
  | "signature"
  | "divider"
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
  pdfPreviewImage: string | null;
  generating: boolean;
  pdfError: string | null;
  hasPendingChanges: boolean;
  onUpdatePreview: () => void | Promise<void>;
  onDownloadPdf?: () => void;
}

export function InteractivePdfEditor({
  fields,
  layout,
  updateField,
  updateLayout,
  resetLayout,
  handleImageUpload,
  pdfUrl,
  pdfPreviewImage,
  generating,
  pdfError,
  hasPendingChanges,
  onUpdatePreview,
  onDownloadPdf,
}: InteractivePdfEditorProps) {
  const [mode, setMode] = useState<"interactive" | "pdf">("interactive");
  const [selected, setSelected] = useState<SelectableSection>(null);
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [activeHeaderEl, setActiveHeaderEl] = useState<HeaderElementKey>("companyName");
  const headerElStyles = layout.headerElementStyles || DEFAULT_HEADER_ELEMENT_STYLES;
  const [fitToPage, setFitToPage] = useState(true);
  const [fitScale, setFitScale] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [changesApplied, setChangesApplied] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);

  React.useLayoutEffect(() => {
    const address = addressRef.current;
    if (!address) return;
    address.style.height = "auto";
    address.style.height = `${address.scrollHeight + 1}px`;
  }, [fields.companyAddress, headerElStyles.companyAddress.size, headerElStyles.companyAddress.line]);

  React.useEffect(() => {
    if (!fitToPage || !previewContainerRef.current) {
      setFitScale(1);
      return;
    }
    const updateScale = () => {
      if (!previewContainerRef.current) return;
      const availH = previewContainerRef.current.clientHeight - 32;
      const availW = previewContainerRef.current.clientWidth - 32;
      const scaleH = availH / 842;
      const scaleW = availW / 595;
      setFitScale(Math.max(0.25, Math.min(1, scaleH, scaleW)));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(previewContainerRef.current);
    return () => observer.disconnect();
  }, [fitToPage, isExpanded]);

  const updateHeaderElStyle = <K extends keyof HeaderElementStyle>(
    key: K,
    value: HeaderElementStyle[K]
  ) => {
    updateLayout("headerElementStyles", {
      ...headerElStyles,
      [activeHeaderEl]: { ...headerElStyles[activeHeaderEl], [key]: value },
    });
  };
  const pageRef = useRef<HTMLDivElement>(null);

  const startDrag = (
    e: React.MouseEvent | React.TouchEvent,
    type:
      | "move-logo"
      | "resize-logo"
      | "move-sig"
      | "resize-sig"
      | "move-header"
      | "resize-header"
      | "resize-divider-left"
      | "resize-divider-right"
      | "move-recipient"
      | "move-body"
      | "move-title"
      | "move-divider"
  ) => {
    e.stopPropagation();
    if ("cancelable" in e && e.cancelable) {
      e.preventDefault();
    }
    const getPoint = (ev: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
      if ("touches" in ev && ev.touches.length > 0) {
        return { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
      }
      if ("changedTouches" in ev && ev.changedTouches.length > 0) {
        return { x: ev.changedTouches[0].clientX, y: ev.changedTouches[0].clientY };
      }
      return { x: (ev as MouseEvent).clientX, y: (ev as MouseEvent).clientY };
    };
    const startPt = getPoint(e);
    const startX = startPt.x;
    const startY = startPt.y;
    const activeScale = fitToPage ? fitScale : 1;
    const initLogoX = layout.logoOffsetX;
    const initLogoY = layout.logoOffsetY;
    const initLogoSize = layout.logoSize;
    const initSigX = layout.signatureOffsetX;
    const initSigY = layout.signatureOffsetY;
    const initSigSize = layout.signatureSize;
    const initHeaderX = layout.headerOffsetX || 0;
    const initHeaderY = layout.headerOffsetY || 0;
    const initHeaderSize = headerElStyles.companyName.size;
    const initDivX = layout.dividerOffsetX || 0;
    const initDivY = layout.dividerOffsetY || 0;
    const initDivW = layout.dividerWidth || 495;
    const initRecX = layout.recipientOffsetX || 0;
    const initRecY = layout.recipientOffsetY || 0;
    const initBodyX = layout.bodyOffsetX || 0;
    const initBodyY = layout.bodyOffsetY || 0;
    const initTitleX = layout.titleOffsetX || 0;
    const initTitleY = layout.titleOffsetY || 0;

    const onMove = (ev: MouseEvent | TouchEvent) => {
      if ("touches" in ev && ev.cancelable) {
        ev.preventDefault();
      }
      const pt = getPoint(ev);
      const dx = (pt.x - startX) / activeScale;
      const dy = (pt.y - startY) / activeScale;
      if (type === "move-divider") {
        updateLayout("dividerOffsetX", Math.max(-40, Math.min(200, initDivX + dx)));
        updateLayout("dividerOffsetY", Math.max(-40, Math.min(40, initDivY - dy)));
      } else if (type === "move-title") {
        updateLayout("titleOffsetX", Math.max(-120, Math.min(120, initTitleX + dx)));
        updateLayout("titleOffsetY", Math.max(-60, Math.min(60, initTitleY - dy)));
      } else if (type === "move-recipient") {
        updateLayout("recipientOffsetX", Math.max(-80, Math.min(120, initRecX + dx)));
        updateLayout("recipientOffsetY", Math.max(-80, Math.min(80, initRecY - dy)));
      } else if (type === "move-body") {
        updateLayout("bodyOffsetX", Math.max(-80, Math.min(120, initBodyX + dx)));
        updateLayout("bodyOffsetY", Math.max(-80, Math.min(80, initBodyY - dy)));
      } else if (type === "resize-divider-right") {
        updateLayout("dividerWidth", Math.max(120, Math.min(540, initDivW + dx * 1.2)));
      } else if (type === "resize-divider-left") {
        const nextX = Math.max(-30, Math.min(200, initDivX + dx));
        const nextW = Math.max(120, Math.min(540, initDivW - dx));
        updateLayout("dividerOffsetX", nextX);
        updateLayout("dividerWidth", nextW);
      } else if (type === "resize-header") {
        const nextSize = Math.max(8, Math.min(26, Math.round(initHeaderSize + dx * 0.15)));
        updateLayout("headerElementStyles", {
          ...headerElStyles,
          companyName: { ...headerElStyles.companyName, size: nextSize },
        });
      } else if (type === "move-header") {
        updateLayout("headerOffsetX", Math.max(-80, Math.min(120, initHeaderX + dx)));
        updateLayout("headerOffsetY", Math.max(-40, Math.min(60, initHeaderY - dy)));
      } else if (type === "move-logo") {
        updateLayout("logoOffsetY", Math.max(-100, Math.min(100, initLogoY - dy)));
      } else if (type === "resize-logo") {
        updateLayout("logoSize", Math.max(28, Math.min(110, initLogoSize + dx)));
      } else if (type === "move-sig") {
        updateLayout(
          "signatureOffsetY",
          Math.max(-60, Math.min(160, initSigY - dy))
        );
      } else if (type === "resize-sig") {
        updateLayout(
          "signatureSize",
          Math.max(50, Math.min(150, initSigSize + dx))
        );
      }
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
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
    <div
      className={
        isExpanded
          ? "fixed inset-0 z-50 bg-white p-5 flex flex-col overflow-hidden"
          : "bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col min-h-[520px] sm:min-h-[640px] xl:min-h-0 xl:h-full xl:overflow-hidden"
      }
    >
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

        <div className="flex items-center gap-2 flex-nowrap overflow-x-auto">
          <button
            type="button"
            onClick={onUpdatePreview}
            disabled={!hasPendingChanges || generating}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-[#2563EB] text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${generating ? "animate-spin" : ""}`} />
            {generating ? "Updating..." : "Update PDF Preview"}
          </button>
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <LayoutTemplate className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />
            Templates
          </button>
          <button
            type="button"
            onClick={() =>
              setSelected((prev) => (prev === "page" ? null : "page"))
            }
            className={`inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selected === "page"
                ? "bg-[#2563EB] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            Margins &amp; Spacing
          </button>
          <button
            type="button"
            onClick={() => setFitToPage((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              fitToPage
                ? "bg-[#189A99] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5 shrink-0" />
            Fit to Page
          </button>
          <button
            type="button"
            onClick={() => {
              setIsExpanded((v) => {
                if (v) setFitToPage(true);
                return !v;
              });
            }}
            className={`inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              isExpanded
                ? "bg-[#189A99] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isExpanded ? (
              <Minimize2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Expand className="w-3.5 h-3.5 shrink-0" />
            )}
            {isExpanded ? "Collapse" : "Expand"}
          </button>
          <button
            type="button"
            onClick={resetLayout}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            Reset
          </button>
          <div className="inline-flex items-center h-8 rounded-lg bg-slate-100 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setMode("interactive")}
              className={`inline-flex items-center justify-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                mode === "interactive"
                  ? "bg-white text-[#172033] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("pdf")}
              className={`inline-flex items-center justify-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                mode === "pdf"
                  ? "bg-white text-[#172033] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              PDF
            </button>
          </div>
        </div>
      </div>

      {/* Contextual Floating Toolbar for Selected Element */}
      {mode === "interactive" && selected && (
        <div className="mb-2 p-2 rounded-xl bg-slate-50 border border-blue-200 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-[10px] text-[#2563EB]">
            {selected === "page" ? "Page Margins & Spacing" : `${selected} selected`}
          </span>

          {selected === "header" && (
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {HEADER_ELEMENT_LABELS.map((el) => (
                  <button
                    key={el.key}
                    type="button"
                    onClick={() => setActiveHeaderEl(el.key)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                      activeHeaderEl === el.key
                        ? "bg-[#189A99] text-white"
                        : "bg-slate-200/70 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {el.label}
                  </button>
                ))}
                <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 ml-auto shrink-0">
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
                      onClick={() => updateHeaderElStyle("align", align)}
                      title={`Align ${activeHeaderEl} ${align}`}
                      className={`p-1 rounded-md transition-colors ${
                        headerElStyles[activeHeaderEl].align === align
                          ? "bg-[#2563EB] text-white"
                          : "text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    ["size", "Size", 7, 24],
                    ["line", "Line", 8, 24],
                    ["x", "X Pos", -80, 120],
                    ["y", "Y Pos", -40, 60],
                  ] as const
                ).map(([key, label, min, max]) => (
                  <label
                    key={key}
                    className="flex flex-col text-[10px] leading-tight text-slate-600"
                  >
                    <span className="flex justify-between">
                      <span>{label}</span>
                      <span className="font-mono">
                        {headerElStyles[activeHeaderEl][key]}pt
                      </span>
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={headerElStyles[activeHeaderEl][key]}
                      onChange={(e) =>
                        updateHeaderElStyle(key, Number(e.target.value))
                      }
                      className="w-full h-1.5 accent-[#2563EB]"
                    />
                  </label>
                ))}
              </div>
            </div>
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

          {selected === "divider" && (
            <>
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Thickness ({layout.dividerThickness || 1.5}pt)</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.5}
                  value={layout.dividerThickness || 1.5}
                  onChange={(e) =>
                    updateLayout("dividerThickness", Number(e.target.value))
                  }
                  className="w-20 accent-[#2563EB]"
                />
              </label>
              <label className="flex items-center gap-1.5 text-slate-600">
                <span>Color</span>
                <input
                  type="color"
                  value={layout.dividerColor || fields.brandColor || "#2563EB"}
                  onChange={(e) => updateLayout("dividerColor", e.target.value)}
                  className="w-6 h-6 rounded border border-slate-200 cursor-pointer"
                />
              </label>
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
          <div className="flex-1 min-w-0 min-h-0 w-full rounded-xl bg-slate-100 flex flex-col overflow-hidden">
            <div className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-white border-b border-slate-200 text-xs shrink-0">
              <span className="text-slate-600 font-medium hidden sm:inline">
                PDF Preview Ready
              </span>
              <span className="text-slate-600 font-medium sm:hidden">
                PDF Ready
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Open PDF
                </a>
                {onDownloadPdf && (
                  <button
                    type="button"
                    onClick={onDownloadPdf}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#189A99] text-white hover:bg-[#13807F] font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 min-h-0 w-full overflow-auto p-2 sm:p-4 flex justify-center items-start">
              {pdfPreviewImage ? (
                <img
                  src={pdfPreviewImage}
                  alt="Complete PDF document preview"
                  className="block w-full max-w-[595px] h-auto shrink-0 shadow-sm xl:w-auto xl:max-w-full xl:max-h-[70vh]"
                />
              ) : (
                <p className="p-4 text-sm text-slate-600">Preview unavailable. Use Open PDF or Download.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
            Generating PDF preview...
          </div>
        )
      ) : null}
      <div
        ref={previewContainerRef}
        style={mode === "pdf" ? {
          position: "fixed", left: "-10000px", top: 0, width: "627px", height: "874px",
          pointerEvents: "none",
        } : undefined}
        aria-hidden={mode === "pdf" ? true : undefined}
        className={`flex-1 min-h-0 bg-slate-100 rounded-xl p-3 sm:p-4 flex justify-center items-start ${
          fitToPage ? "overflow-hidden" : "overflow-auto"
        }`}
        onClick={() => setSelected(null)}
      >
          {/* Scaled wrapper matching exact A4 proportions */}
          <div
            style={{
              width: fitToPage ? `${595 * fitScale}px` : "595px",
              height: fitToPage ? `${842 * fitScale}px` : "842px",
            }}
            className="shrink-0"
          >
            {/* Interactive A4 Page (595x842pt) */}
            <div
              ref={pageRef}
              data-document-preview="true"
              onClick={(e) => e.stopPropagation()}
              className="relative w-[595px] h-[842px] bg-white shadow-md rounded-sm overflow-hidden select-none text-[#1C2438] origin-top-left transition-transform duration-200"
              style={{
                paddingTop: `${layout.marginTop}px`,
                paddingBottom: `${layout.marginBottom}px`,
                paddingLeft: `${layout.marginLeft}px`,
                paddingRight: `${layout.marginRight}px`,
                transform: fitToPage ? `scale(${fitScale})` : undefined,
              }}
            >
            {/* Background: Custom Template or Decorative Blue Waves */}
            {layout.templateId === "custom" && layout.customTemplateDataUrl ? (
              <img
                src={layout.customTemplateDataUrl}
                alt="Custom Letterhead Background"
                className="absolute inset-0 z-0 w-full h-full object-fill pointer-events-none"
              />
            ) : layout.templateId === "navy-gold" ? (
              <img
                src="/templates/navy-gold-letterhead.png"
                alt="Navy & Gold Letterhead Background"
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
              className="relative z-10 flex items-start justify-between gap-2"
              style={{ lineHeight: `${layout.headerLineSpacing || 12}px` }}
            >
              <div className="relative flex items-start gap-2.5 flex-1">
                {!layout.hideLogo && (
                  <div
                    onClick={() => setSelected("logo")}
                    onMouseDown={(e) => startDrag(e, "move-logo")}
                    onTouchStart={(e) => startDrag(e, "move-logo")}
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
                    {selected === "logo" && (
                      <div
                        onMouseDown={(e) => startDrag(e, "resize-logo")}
                      onTouchStart={(e) => startDrag(e, "resize-logo")}
                        title="Drag to resize"
                        className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#2563EB] border border-white rounded-xs cursor-nwse-resize"
                      />
                    )}
                  </div>
                )}

                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected("header");
                  }}
                  onMouseDown={(e) => startDrag(e, "move-header")}
                  style={{
                    transform: `translate(${(layout.headerOffsetX || 0) * 0.75}px, ${-(layout.headerOffsetY || 0) * 0.75}px)`,
                  }}
                  className={`relative min-w-0 flex-1 flex flex-col cursor-move rounded p-1 transition-shadow ${alignClass(
                    layout.headerAlign || "left"
                  )} ${
                    selected === "header"
                      ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                      : "hover:ring-1 hover:ring-blue-200"
                  }`}
                >
                  {selected === "header" && (
                    <div
                      onMouseDown={(e) => startDrag(e, "resize-header")}
                      title="Drag corner to resize company name"
                      className="absolute -bottom-1 -right-1 z-20 w-3 h-3 bg-[#2563EB] border border-white rounded-xs cursor-nwse-resize"
                    />
                  )}
                  <div className="w-full flex items-center gap-1.5">
                    <input
                      type="text"
                      value={fields.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected("header");
                        setActiveHeaderEl("companyName");
                      }}
                      style={{
                        fontSize: `${headerElStyles.companyName.size}px`,
                        lineHeight: `${headerElStyles.companyName.line}px`,
                        textAlign: headerElStyles.companyName.align,
                        transform: `translate(${headerElStyles.companyName.x * 0.75}px, ${-headerElStyles.companyName.y * 0.75}px)`,
                      }}
                      className="w-full font-bold text-[#172554] uppercase bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={fields.companyWebsite}
                    onChange={(e) =>
                      updateField("companyWebsite", e.target.value)
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected("header");
                      setActiveHeaderEl("companyWebsite");
                    }}
                    style={{
                      fontSize: `${headerElStyles.companyWebsite.size}px`,
                      lineHeight: `${headerElStyles.companyWebsite.line}px`,
                      textAlign: headerElStyles.companyWebsite.align,
                      transform: `translate(${headerElStyles.companyWebsite.x * 0.75}px, ${-headerElStyles.companyWebsite.y * 0.75}px)`,
                    }}
                    className="w-full text-slate-500 bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="text-right text-slate-700 pt-7 shrink-0 w-[165px]">
                <input
                  type="text"
                  value={fields.companyPhone}
                  onChange={(e) => updateField("companyPhone", e.target.value)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected("header");
                    setActiveHeaderEl("companyPhone");
                  }}
                  style={{
                    fontSize: `${headerElStyles.companyPhone.size}px`,
                    lineHeight: `${headerElStyles.companyPhone.line}px`,
                    textAlign: headerElStyles.companyPhone.align,
                    transform: `translate(${headerElStyles.companyPhone.x * 0.75}px, ${-headerElStyles.companyPhone.y * 0.75}px)`,
                  }}
                  className="w-full bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={fields.companyEmail}
                  onChange={(e) => updateField("companyEmail", e.target.value)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected("header");
                    setActiveHeaderEl("companyEmail");
                  }}
                  style={{
                    fontSize: `${headerElStyles.companyEmail.size}px`,
                    lineHeight: `${headerElStyles.companyEmail.line}px`,
                    textAlign: headerElStyles.companyEmail.align,
                    transform: `translate(${headerElStyles.companyEmail.x * 0.75}px, ${-headerElStyles.companyEmail.y * 0.75}px)`,
                  }}
                  className="w-full bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
                <textarea
                  ref={addressRef}
                  aria-label="Company address"
                  rows={1}
                  value={fields.companyAddress}
                  onChange={(e) => updateField("companyAddress", e.target.value)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected("header");
                    setActiveHeaderEl("companyAddress");
                  }}
                  style={{
                    fontSize: `${headerElStyles.companyAddress.size}px`,
                    lineHeight: `${headerElStyles.companyAddress.line}px`,
                    textAlign: headerElStyles.companyAddress.align,
                    transform: `translate(${headerElStyles.companyAddress.x * 0.75}px, ${-headerElStyles.companyAddress.y * 0.75}px)`,
                  }}
                  className="block w-full resize-none overflow-hidden bg-transparent border-b border-transparent focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Divider with blue selection box, move handle & end handles */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                setSelected("divider");
              }}
              className={`relative z-10 mt-3 mb-4 py-1.5 rounded cursor-pointer group ${
                selected === "divider"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{
                marginLeft: `${(layout.dividerOffsetX || 0) * 0.75}px`,
                transform: `translateY(${-(layout.dividerOffsetY || 0) * 0.75}px)`,
                width: `${((layout.dividerWidth || 495) / 495) * 100}%`,
                maxWidth: "100%",
              }}
            >
              <div
                style={{
                  borderTopWidth: `${layout.dividerThickness || 1.5}px`,
                  borderTopStyle: "solid",
                  borderColor:
                    layout.dividerColor || fields.brandColor || "#2563EB",
                }}
              />
              {selected === "divider" && (
                <button
                  type="button"
                  onMouseDown={(e) => startDrag(e, "move-divider")}
                  title="Drag to move divider line"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 p-1 rounded-full bg-[#2563EB] text-white shadow-sm cursor-move hover:bg-blue-700"
                >
                  <Move className="w-3 h-3" />
                </button>
              )}
              <div
                onMouseDown={(e) => startDrag(e, "resize-divider-left")}
                title="Drag left end of line"
                className={`absolute -left-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#2563EB] border border-white rounded-full cursor-ew-resize transition-opacity ${
                  selected === "divider"
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100"
                }`}
              />
              <div
                onMouseDown={(e) => startDrag(e, "resize-divider-right")}
                title="Drag right end of line"
                className={`absolute -right-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#2563EB] border border-white rounded-full cursor-ew-resize transition-opacity ${
                  selected === "divider"
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100"
                }`}
              />
            </div>

            {/* Title */}
            <div
              onClick={() => setSelected("title")}
              onMouseDown={(e) => startDrag(e, "move-title")}
              className={`relative z-10 cursor-move rounded px-1 py-0.5 ${alignClass(
                layout.titleAlign
              )} ${
                selected === "title"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{
                marginBottom: `${layout.sectionSpacing * 0.7}px`,
                transform: `translate(${(layout.titleOffsetX || 0) * 0.75}px, ${-(layout.titleOffsetY || 0) * 0.75}px)`,
              }}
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
              onMouseDown={(e) => startDrag(e, "move-recipient")}
              className={`relative z-10 cursor-move rounded p-1 flex justify-between items-start gap-2 ${
                selected === "recipient"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{
                marginBottom: `${layout.sectionSpacing * 0.7}px`,
                transform: `translate(${(layout.recipientOffsetX || 0) * 0.75}px, ${-(layout.recipientOffsetY || 0) * 0.75}px)`,
              }}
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
              onMouseDown={(e) => startDrag(e, "move-body")}
              className={`relative z-10 cursor-move rounded p-1 flex flex-col ${alignClass(
                layout.bodyAlign
              )} ${
                selected === "body"
                  ? "ring-2 ring-[#2563EB] bg-blue-50/30"
                  : "hover:ring-1 hover:ring-blue-200"
              }`}
              style={{
                lineHeight: `${layout.lineSpacing}px`,
                gap: `${layout.paragraphSpacing * 0.45}px`,
                transform: `translate(${(layout.bodyOffsetX || 0) * 0.75}px, ${-(layout.bodyOffsetY || 0) * 0.75}px)`,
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
              onTouchStart={(e) => startDrag(e, "move-sig")}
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
                  onTouchStart={(e) => startDrag(e, "resize-sig")}
                  title="Drag to resize signature"
                  className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#2563EB] border border-white rounded-xs cursor-nwse-resize"
                />
              )}
            </div>
          </div>
      </div>

      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-white">
        <span className="text-xs text-slate-500">
          {changesApplied
            ? "Changes applied. Review the document or send to PDF."
            : "Edit and align sections above, then apply changes to review."}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              setSelected(null);
              await onUpdatePreview();
              setChangesApplied(true);
              setTimeout(() => setChangesApplied(false), 3000);
            }}
            disabled={generating}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold whitespace-nowrap bg-slate-100 text-slate-800 hover:bg-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {changesApplied ? "Changes Applied ✓" : "Apply Changes"}
          </button>
          <button
            type="button"
            onClick={async () => {
              setSelected(null);
              await onUpdatePreview();
              setMode("pdf");
              setIsExpanded(true);
            }}
            disabled={generating}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold whitespace-nowrap bg-[#189A99] text-white hover:bg-[#13807F] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            Send to PDF
          </button>
          {onDownloadPdf && (
            <button
              type="button"
              onClick={async () => {
                setSelected(null);
                await onUpdatePreview();
                onDownloadPdf();
              }}
              disabled={generating}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold whitespace-nowrap bg-[#2563EB] text-white hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              Download PDF
            </button>
          )}
        </div>
      </div>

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
