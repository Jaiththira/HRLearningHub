"use client";

import React from "react";
import { Check, LayoutTemplate, Upload, X } from "lucide-react";
import { PdfTemplateId } from "@/types/hr";

interface TemplateGalleryModalProps {
  open: boolean;
  selectedTemplate: PdfTemplateId;
  customTemplateDataUrl?: string | null;
  onSelect: (templateId: PdfTemplateId) => void;
  onUploadCustomTemplate: (dataUrl: string) => void;
  onClose: () => void;
}

const TEMPLATES: {
  id: PdfTemplateId;
  name: string;
  description: string;
}[] = [
  {
    id: "blue-wave",
    name: "Existing Blue Wave",
    description: "Layered corporate blue waves top-right & bottom",
  },
  {
    id: "navy-gold",
    name: "Navy & Gold Wave",
    description: "Royal navy & gold curved letterhead",
  },
  {
    id: "corporate-angular",
    name: "Corporate Angular",
    description: "Navy & amber angular header and footer bars",
  },
  {
    id: "executive-gold",
    name: "Executive Gold",
    description: "Charcoal & gold geometric executive trim",
  },
  {
    id: "modern-blue-corner",
    name: "Modern Blue Corner",
    description: "Diagonal blue & orange corner ribbons",
  },
  {
    id: "classic-professional",
    name: "Classic Professional",
    description: "Clean double-border executive letterhead",
  },
];

function TemplateThumbnail({ id }: { id: PdfTemplateId }) {
  return (
    <svg
      viewBox="0 0 120 160"
      className="w-full h-32 bg-white rounded-lg border border-slate-200 shadow-2xs"
    >
      {id === "navy-gold" && (
        <>
          <path d="M 0 0 L 120 0 L 120 18 Q 60 6 0 18 Z" fill="#0F1F4B" />
          <path d="M 0 18 Q 60 6 120 22 L 120 26 Q 60 11 0 22 Z" fill="#D4AF37" />
          <path d="M 0 138 Q 60 152 120 138 L 120 160 L 0 160 Z" fill="#0F1F4B" />
          <path d="M 0 134 Q 60 148 120 134 L 120 138 Q 60 152 0 138 Z" fill="#D4AF37" />
        </>
      )}
      {id === "blue-wave" && (
        <>
          <path d="M 60 0 C 80 6 100 16 120 30 L 120 0 Z" fill="#D9E8FA" />
          <path d="M 80 0 C 95 8 108 16 120 24 L 120 0 Z" fill="#2563EB" />
          <path d="M 0 140 C 40 154 80 154 120 135 L 120 160 L 0 160 Z" fill="#2563EB" />
        </>
      )}
      {id === "corporate-angular" && (
        <>
          <path d="M 0 0 L 65 0 L 72 14 L 0 14 Z" fill="#172554" opacity="0.15" />
          <path d="M 65 0 L 120 0 L 120 14 L 72 14 Z" fill="#EB9414" />
          <path d="M 0 148 L 75 148 L 80 160 L 0 160 Z" fill="#EB9414" />
          <path d="M 75 144 L 120 144 L 120 160 L 70 160 Z" fill="#172554" />
        </>
      )}
      {id === "executive-gold" && (
        <>
          <path d="M 0 0 L 45 0 L 52 10 L 0 10 Z" fill="#EB9414" />
          <path d="M 46 0 L 120 0 L 120 12 L 53 12 Z" fill="#292D38" />
          <path d="M 0 148 L 75 148 L 82 160 L 0 160 Z" fill="#292D38" />
          <path d="M 76 151 L 120 151 L 120 160 L 82 160 Z" fill="#EB9414" />
        </>
      )}
      {id === "modern-blue-corner" && (
        <>
          <path d="M 0 0 L 32 0 L 0 32 Z" fill="#2563EB" />
          <path d="M 34 0 L 42 0 L 0 42 L 0 34 Z" fill="#EB9414" />
          <path d="M 88 160 L 120 128 L 120 160 Z" fill="#2563EB" />
          <path d="M 78 160 L 86 160 L 120 126 L 120 118 Z" fill="#EB9414" />
        </>
      )}
      {id === "classic-professional" && (
        <>
          <rect
            x="6"
            y="6"
            width="108"
            height="148"
            fill="none"
            stroke="#2563EB"
            strokeWidth="1.5"
          />
          <rect
            x="9"
            y="9"
            width="102"
            height="142"
            fill="none"
            stroke="#BFDBFE"
            strokeWidth="0.8"
          />
        </>
      )}
      {/* Placeholder document lines */}
      <rect x="14" y="28" width="40" height="4" rx="1" fill="#1E293B" opacity="0.25" />
      <rect x="35" y="46" width="50" height="4" rx="1" fill="#2563EB" opacity="0.45" />
      <rect x="14" y="64" width="92" height="2.5" rx="1" fill="#94A3B8" opacity="0.45" />
      <rect x="14" y="72" width="84" height="2.5" rx="1" fill="#94A3B8" opacity="0.45" />
      <rect x="14" y="80" width="88" height="2.5" rx="1" fill="#94A3B8" opacity="0.45" />
      <rect x="74" y="122" width="32" height="2" rx="1" fill="#64748B" opacity="0.5" />
    </svg>
  );
}

export function TemplateGalleryModal({
  open,
  selectedTemplate,
  customTemplateDataUrl,
  onSelect,
  onUploadCustomTemplate,
  onClose,
}: TemplateGalleryModalProps) {
  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUploadCustomTemplate(reader.result);
        onSelect("custom");
        onClose();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-bold text-[#172033]">
                Letterhead Template Gallery
              </h3>
              <p className="text-[11px] text-slate-500">
                Choose a design — all your document details and logo are preserved
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#189A99] text-white text-xs font-semibold cursor-pointer hover:bg-[#13807F] transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Browse Template
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {TEMPLATES.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onSelect(tpl.id);
                  onClose();
                }}
                className={`text-left p-2.5 rounded-xl border transition-all ${
                  active
                    ? "border-[#2563EB] bg-blue-50/40 ring-2 ring-[#2563EB]/20"
                    : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                }`}
              >
                <div className="relative">
                  <TemplateThumbnail id={tpl.id} />
                  {active && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-[#172033]">
                  {tpl.name}
                </div>
                <div className="text-[10px] text-slate-500 leading-tight mt-0.5">
                  {tpl.description}
                </div>
              </button>
            );
          })}

          {customTemplateDataUrl && (
            <button
              type="button"
              onClick={() => {
                onSelect("custom");
                onClose();
              }}
              className={`text-left p-2.5 rounded-xl border transition-all ${
                selectedTemplate === "custom"
                  ? "border-[#2563EB] bg-blue-50/40 ring-2 ring-[#2563EB]/20"
                  : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
              }`}
            >
              <div className="relative">
                <img
                  src={customTemplateDataUrl}
                  alt="Custom Template"
                  className="w-full h-32 object-cover bg-white rounded-lg border border-slate-200 shadow-2xs"
                />
                {selectedTemplate === "custom" && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
              <div className="mt-2 text-xs font-bold text-[#172033]">
                Custom Template
              </div>
              <div className="text-[10px] text-slate-500 leading-tight mt-0.5">
                Uploaded letterhead background
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
