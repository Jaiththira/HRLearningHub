"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { InteractivePdfEditor } from "@/components/InteractivePdfEditor";
import { useHR } from "@/context/HRContext";
import {
  DEFAULT_PDF_LAYOUT,
  DocumentFields,
  DocumentType,
  PdfLayoutSettings,
} from "@/types/hr";
import { generateHRDocumentPdf } from "@/lib/pdfGenerator";
import { getEditorPreviewImage } from "@/lib/previewPdf";

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "offer", label: "Offer Letter" },
  { value: "appointment", label: "Appointment Letter" },
  { value: "confirmation", label: "Confirmation Letter" },
  { value: "promotion", label: "Promotion Letter" },
  { value: "relieving", label: "Relieving Letter" },
  { value: "experience", label: "Experience Certificate" },
];

const DETAILS_SECTION_LABELS: Record<DocumentType, string> = {
  offer: "4. Offer Details",
  appointment: "4. Appointment Details",
  confirmation: "4. Confirmation Details",
  promotion: "4. Promotion Details",
  relieving: "4. Relieving Details",
  experience: "4. Service Record",
};

function createInitialDrafts(
  companyName: string,
  signatoryName: string,
  signatoryTitle: string
): Record<DocumentType, DocumentFields> {
  const base: Omit<
    DocumentFields,
    | "docType"
    | "salutationText"
    | "openingParagraph"
    | "sectionHeading"
    | "detailsSummary"
  > = {
    companyName,
    companyAddress: "100 Innovation Drive, Suite 400, San Francisco, CA",
    companyWebsite: "www.horizontech.io",
    companyPhone: "+1 (555) 234-5678",
    companyEmail: "hr@horizontech.io",
    brandColor: "#2563EB",
    issueDate: "2026-12-21",
    candidateName: "Jordan Hayes",
    candidateEmail: "jordan.hayes@example.com",
    candidateAddress: "123 Anywhere St, Any City, ST 12345",
    jobTitle: "Full Stack Engineer",
    previousJobTitle: "Software Engineer",
    department: "Engineering",
    workLocation: "Main Office",
    joiningDate: "2027-01-11",
    lastWorkingDate: "2026-12-31",
    offerDeadline: "2027-01-05",
    employmentType: "Full-Time",
    probationPeriod: "3 Months",
    confirmationDate: "2027-04-11",
    handoverDetails: "All project files, credentials, and assets handed over.",
    salary: "$125,000 / year",
    managerName: "David Chen",
    signatoryName,
    signatoryTitle,
    customNotes: "",
  };

  return {
    offer: {
      ...base,
      docType: "offer",
      salutationText: "Dear Jordan Hayes,",
      openingParagraph: `We are pleased to offer you the position of Full Stack Engineer at ${companyName}.`,
      sectionHeading: "Offer Details",
      detailsSummary:
        "We look forward to your contribution and growth with us. Please confirm your acceptance by replying to this letter.",
    },
    appointment: {
      ...base,
      docType: "appointment",
      salutationText: "Dear Jordan Hayes,",
      openingParagraph: `Further to your acceptance of our offer, we are delighted to formally appoint you as Full Stack Engineer at ${companyName}.`,
      sectionHeading: "Appointment Details",
      detailsSummary:
        `Your employment will be governed by the company's standard policies and code of conduct. Welcome to ${companyName}!`,
    },
    confirmation: {
      ...base,
      docType: "confirmation",
      salutationText: "Dear Jordan Hayes,",
      openingParagraph: `Following the successful completion of your probationary period, we are pleased to confirm your permanent employment as Full Stack Engineer at ${companyName}.`,
      sectionHeading: "Confirmation Details",
      detailsSummary:
        `We appreciate your dedication and look forward to your continued success with ${companyName}.`,
    },
    promotion: {
      ...base,
      docType: "promotion",
      jobTitle: "Senior Full Stack Engineer",
      salary: "$145,000 / year",
      salutationText: "Dear Jordan Hayes,",
      openingParagraph: `In recognition of your outstanding performance and contributions to ${companyName}, we are thrilled to inform you of your promotion.`,
      sectionHeading: "Promotion Details",
      detailsSummary:
        "Congratulations on this well-deserved milestone! We are excited to see you thrive in your new role.",
    },
    relieving: {
      ...base,
      docType: "relieving",
      salutationText: "To Whom It May Concern,",
      openingParagraph: `This is to certify that Jordan Hayes was employed with ${companyName} and has been relieved of all duties.`,
      sectionHeading: "Relieving Details",
      detailsSummary:
        "We thank Jordan Hayes for their contributions and wish them every success in their future endeavors.",
    },
    experience: {
      ...base,
      docType: "experience",
      salutationText: "To Whom It May Concern,",
      openingParagraph: `This is to certify that Jordan Hayes served with ${companyName} in the Engineering department.`,
      sectionHeading: "Service Record",
      detailsSummary:
        "Throughout their tenure, Jordan Hayes demonstrated professionalism, integrity, and strong domain expertise.",
    },
  };
}

export default function DocumentBuilderPage() {
  const { state, logActivity } = useHR();
  const [activeType, setActiveType] = useState<DocumentType>("offer");
  const [drafts, setDrafts] = useState<Record<DocumentType, DocumentFields>>(
    () =>
      createInitialDrafts(
        state.profile.companyName,
        state.profile.name,
        state.profile.role
      )
  );

  const [layout, setLayout] = useState<PdfLayoutSettings>(DEFAULT_PDF_LAYOUT);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hr_pdf_layout_prefs");
      if (saved) {
        setLayout({ ...DEFAULT_PDF_LAYOUT, ...JSON.parse(saved) });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateLayout = <K extends keyof PdfLayoutSettings>(
    key: K,
    value: PdfLayoutSettings[K]
  ) => {
    setLayout((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem("hr_pdf_layout_prefs", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetLayout = () => {
    setLayout(DEFAULT_PDF_LAYOUT);
    try {
      localStorage.removeItem("hr_pdf_layout_prefs");
    } catch {
      // ignore
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "customLogoDataUrl" | "customSignatureDataUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateLayout(target, reader.result);
        if (target === "customLogoDataUrl") {
          updateLayout("hideLogo", false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const fields = { ...drafts[activeType], layout };

  const updateField = <K extends keyof DocumentFields>(
    key: K,
    value: DocumentFields[K]
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [activeType]: {
        ...prev[activeType],
        [key]: value,
      },
    }));
  };

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfPreviewImage, setPdfPreviewImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [lastRenderedSnapshot, setLastRenderedSnapshot] = useState<
    string | null
  >(null);
  const pdfUrlRef = useRef<string | null>(null);
  const renderSeqRef = useRef(0);

  const currentSnapshot = JSON.stringify(fields);
  const hasPendingChanges =
    lastRenderedSnapshot !== null && currentSnapshot !== lastRenderedSnapshot;

  const generatePreview = useCallback(async (targetFields: DocumentFields) => {
    const seq = ++renderSeqRef.current;
    setGenerating(true);
    setPdfError(null);
    try {
      const bytes = await generateHRDocumentPdf(targetFields);
      if (seq !== renderSeqRef.current) return;
      const blob = new Blob([new Uint8Array(bytes)], {
        type: "application/pdf",
      });
      const nextUrl = URL.createObjectURL(blob);
      if (pdfUrlRef.current) {
        URL.revokeObjectURL(pdfUrlRef.current);
      }
      pdfUrlRef.current = nextUrl;
      setPdfUrl(nextUrl);
      setPdfPreviewImage(getEditorPreviewImage(JSON.stringify(targetFields)));
      setLastRenderedSnapshot(JSON.stringify(targetFields));
    } catch (err) {
      if (seq !== renderSeqRef.current) return;
      setPdfError(
        err instanceof Error ? err.message : "Failed to generate PDF"
      );
    } finally {
      if (seq === renderSeqRef.current) {
        setGenerating(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      generatePreview(fields);
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSnapshot, generatePreview]);

  useEffect(() => {
    return () => {
      if (pdfUrlRef.current) {
        URL.revokeObjectURL(pdfUrlRef.current);
        pdfUrlRef.current = null;
      }
    };
  }, []);

  const handleDownload = async () => {
    setGenerating(true);
    try {
      const latestBytes = await generateHRDocumentPdf(fields);
      const blob = new Blob([new Uint8Array(latestBytes)], {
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
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 xl:h-[calc(100vh-112px)] xl:overflow-hidden">
      {/* Left: Section-based Document Editor (independent scroll) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5 xl:h-full xl:overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172033]">
              HR Document Editor
            </h2>
            <p className="text-xs text-slate-500">
              Organized by PDF sections • Click Update PDF Preview to refresh
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={generating}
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
                onClick={() => setActiveType(dt.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  activeType === dt.value
                    ? "bg-[#172554] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {dt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Company Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            1. Company Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={fields.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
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
                  onChange={(e) => updateField("brandColor", e.target.value)}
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
                onChange={(e) => updateField("companyAddress", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Website
              </label>
              <input
                type="text"
                value={fields.companyWebsite}
                onChange={(e) => updateField("companyWebsite", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={fields.companyPhone}
                onChange={(e) => updateField("companyPhone", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={fields.companyEmail}
                onChange={(e) => updateField("companyEmail", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 2. To Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            2. To Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {activeType === "offer" ? "Candidate Name" : "Employee Name"}
              </label>
              <input
                type="text"
                value={fields.candidateName}
                onChange={(e) => updateField("candidateName", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Document Issue Date
              </label>
              <input
                type="date"
                value={fields.issueDate}
                onChange={(e) => updateField("issueDate", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            {activeType === "offer" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Candidate Email
                  </label>
                  <input
                    type="email"
                    value={fields.candidateEmail}
                    onChange={(e) =>
                      updateField("candidateEmail", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Candidate Address
                  </label>
                  <input
                    type="text"
                    value={fields.candidateAddress}
                    onChange={(e) =>
                      updateField("candidateAddress", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}
          </div>
        </section>

        {/* 3. Dear Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            3. Dear Details
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Greeting
              </label>
              <input
                type="text"
                value={fields.salutationText}
                onChange={(e) => updateField("salutationText", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Opening Paragraph
              </label>
              <textarea
                rows={2}
                value={fields.openingParagraph}
                onChange={(e) =>
                  updateField("openingParagraph", e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 4. Document-Specific Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            {DETAILS_SECTION_LABELS[activeType]}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeType === "offer" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Offered Position
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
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
                    onChange={(e) => updateField("department", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Work Location
                  </label>
                  <input
                    type="text"
                    value={fields.workLocation}
                    onChange={(e) =>
                      updateField("workLocation", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Salary
                  </label>
                  <input
                    type="text"
                    value={fields.salary}
                    onChange={(e) => updateField("salary", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Acceptance Deadline
                  </label>
                  <input
                    type="date"
                    value={fields.offerDeadline}
                    onChange={(e) =>
                      updateField("offerDeadline", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            {activeType === "appointment" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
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
                    onChange={(e) => updateField("department", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Reporting Manager
                  </label>
                  <input
                    type="text"
                    value={fields.managerName}
                    onChange={(e) => updateField("managerName", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Employment Type
                  </label>
                  <input
                    type="text"
                    value={fields.employmentType}
                    onChange={(e) =>
                      updateField("employmentType", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Probation Period
                  </label>
                  <input
                    type="text"
                    value={fields.probationPeriod}
                    onChange={(e) =>
                      updateField("probationPeriod", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Work Location
                  </label>
                  <input
                    type="text"
                    value={fields.workLocation}
                    onChange={(e) =>
                      updateField("workLocation", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            {activeType === "confirmation" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Current Designation
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Confirmation Date
                  </label>
                  <input
                    type="date"
                    value={fields.confirmationDate}
                    onChange={(e) =>
                      updateField("confirmationDate", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            {activeType === "promotion" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Previous Designation
                  </label>
                  <input
                    type="text"
                    value={fields.previousJobTitle}
                    onChange={(e) =>
                      updateField("previousJobTitle", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    New Designation
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Promotion Effective Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Revised Salary
                  </label>
                  <input
                    type="text"
                    value={fields.salary}
                    onChange={(e) => updateField("salary", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            {activeType === "relieving" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Last Working Date
                  </label>
                  <input
                    type="date"
                    value={fields.lastWorkingDate}
                    onChange={(e) =>
                      updateField("lastWorkingDate", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Handover Details
                  </label>
                  <input
                    type="text"
                    value={fields.handoverDetails}
                    onChange={(e) =>
                      updateField("handoverDetails", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}

            {activeType === "experience" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={fields.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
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
                    onChange={(e) => updateField("department", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Employment Start Date
                  </label>
                  <input
                    type="date"
                    value={fields.joiningDate}
                    onChange={(e) => updateField("joiningDate", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Employment End Date
                  </label>
                  <input
                    type="date"
                    value={fields.lastWorkingDate}
                    onChange={(e) =>
                      updateField("lastWorkingDate", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </>
            )}
          </div>
        </section>

        {/* 5. Closing Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            5. Closing Details
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Closing Paragraph
            </label>
            <textarea
              rows={2}
              value={fields.detailsSummary}
              onChange={(e) => updateField("detailsSummary", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </section>

        {/* 6. HR Signature Details */}
        <section className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#172554]">
            6. HR Signature Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                HR Name
              </label>
              <input
                type="text"
                value={fields.signatoryName}
                onChange={(e) => updateField("signatoryName", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                HR Designation
              </label>
              <input
                type="text"
                value={fields.signatoryTitle}
                onChange={(e) => updateField("signatoryTitle", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Right: Interactive Live PDF Preview & Direct Editor */}
      <InteractivePdfEditor
        fields={fields}
        layout={layout}
        updateField={updateField}
        updateLayout={updateLayout}
        resetLayout={resetLayout}
        handleImageUpload={handleImageUpload}
        pdfUrl={pdfUrl}
        pdfPreviewImage={pdfPreviewImage}
        generating={generating}
        pdfError={pdfError}
        hasPendingChanges={hasPendingChanges}
        onDownloadPdf={handleDownload}
        onUpdatePreview={() => generatePreview(fields)}
      />
    </div>
  );
}
