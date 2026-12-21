"use client";

import React, { useEffect, useState } from "react";
import { Download, FileText, RefreshCw } from "lucide-react";
import { useHR } from "@/context/HRContext";
import { DocumentFields, DocumentType } from "@/types/hr";
import { generateHRDocumentPdf } from "@/lib/pdfGenerator";

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "offer", label: "Offer Letter" },
  { value: "appointment", label: "Appointment Letter" },
  { value: "confirmation", label: "Confirmation Letter" },
  { value: "relieving", label: "Relieving Letter" },
  { value: "experience", label: "Experience Certificate" },
];

export default function DocumentBuilderPage() {
  const { state, logActivity } = useHR();
  const [fields, setFields] = useState<DocumentFields>({
    docType: "offer",
    companyName: state.profile.companyName,
    companyAddress: "100 Innovation Drive, Suite 400, San Francisco, CA",
    brandColor: "#2563EB",
    issueDate: "2026-12-21",
    candidateName: "Jordan Hayes",
    candidateEmail: "jordan.hayes@example.com",
    jobTitle: "Full Stack Engineer",
    department: "Engineering",
    joiningDate: "2027-01-11",
    lastWorkingDate: "",
    salary: "$125,000 / year",
    managerName: "David Chen",
    signatoryName: state.profile.name,
    signatoryTitle: state.profile.role,
    customNotes: "",
  });

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    const build = async () => {
      setGenerating(true);
      try {
        const bytes = await generateHRDocumentPdf(fields);
        if (cancelled) return;
        const blob = new Blob([new Uint8Array(bytes)], {
          type: "application/pdf",
        });
        objectUrl = URL.createObjectURL(blob);
        setPdfBytes(bytes);
        setPdfUrl(objectUrl);
      } finally {
        if (!cancelled) setGenerating(false);
      }
    };

    const timer = setTimeout(build, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fields]);

  const handleDownload = () => {
    if (!pdfBytes) return;
    const blob = new Blob([new Uint8Array(pdfBytes)], {
      type: "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fields.docType}-${fields.candidateName.toLowerCase().replace(/\s+/g, "-") || "document"}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    logActivity(
      `Downloaded ${DOC_TYPES.find((d) => d.value === fields.docType)?.label} for ${fields.candidateName}`,
      "document"
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Left: Editor */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172033]">
              HR Document Editor
            </h2>
            <p className="text-xs text-slate-500">
              Customize fields and preview the generated PDF in real time
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!pdfBytes || generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>

        {/* Document Type */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Document Type
          </label>
          <div className="flex flex-wrap gap-2">
            {DOC_TYPES.map((dt) => (
              <button
                key={dt.value}
                type="button"
                onClick={() => setFields({ ...fields, docType: dt.value })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  fields.docType === dt.value
                    ? "bg-[#172554] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {dt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Company Branding */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={fields.companyName}
              onChange={(e) =>
                setFields({ ...fields, companyName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Brand Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fields.brandColor}
                onChange={(e) =>
                  setFields({ ...fields, brandColor: e.target.value })
                }
                className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-500">
                {fields.brandColor}
              </span>
            </div>
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Company Address
            </label>
            <input
              type="text"
              value={fields.companyAddress}
              onChange={(e) =>
                setFields({ ...fields, companyAddress: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        {/* Recipient & Role */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Candidate / Employee Name
            </label>
            <input
              type="text"
              value={fields.candidateName}
              onChange={(e) =>
                setFields({ ...fields, candidateName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email
            </label>
            <input
              type="email"
              value={fields.candidateEmail}
              onChange={(e) =>
                setFields({ ...fields, candidateEmail: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Job Title
            </label>
            <input
              type="text"
              value={fields.jobTitle}
              onChange={(e) =>
                setFields({ ...fields, jobTitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Department
            </label>
            <input
              type="text"
              value={fields.department}
              onChange={(e) =>
                setFields({ ...fields, department: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {fields.docType === "relieving" ||
              fields.docType === "experience"
                ? "Last Working Date"
                : "Joining Date"}
            </label>
            <input
              type="date"
              value={
                fields.docType === "relieving" ||
                fields.docType === "experience"
                  ? fields.lastWorkingDate || fields.issueDate
                  : fields.joiningDate
              }
              onChange={(e) =>
                fields.docType === "relieving" ||
                fields.docType === "experience"
                  ? setFields({ ...fields, lastWorkingDate: e.target.value })
                  : setFields({ ...fields, joiningDate: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Compensation
            </label>
            <input
              type="text"
              value={fields.salary}
              onChange={(e) => setFields({ ...fields, salary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Signatory Name
            </label>
            <input
              type="text"
              value={fields.signatoryName}
              onChange={(e) =>
                setFields({ ...fields, signatoryName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Signatory Title
            </label>
            <input
              type="text"
              value={fields.signatoryTitle}
              onChange={(e) =>
                setFields({ ...fields, signatoryTitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Additional Notes (optional)
            </label>
            <textarea
              rows={2}
              value={fields.customNotes}
              onChange={(e) =>
                setFields({ ...fields, customNotes: e.target.value })
              }
              placeholder="Add contingencies, relocation bonus, or custom clauses..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Right: Live PDF Preview */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col min-h-[680px]">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#172033]">
            <FileText className="w-4 h-4 text-[#2563EB]" />
            Live PDF Preview
          </div>
          {generating && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Updating...
            </span>
          )}
        </div>

        {pdfUrl ? (
          <iframe
            src={pdfUrl}
            title="HR Document PDF Preview"
            className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 min-h-[600px]"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
            Generating PDF preview...
          </div>
        )}
      </div>
    </div>
  );
}
