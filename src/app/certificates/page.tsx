"use client";

import React, { useEffect, useState } from "react";
import { Award, Download, PlusCircle } from "lucide-react";
import { useHR } from "@/context/HRContext";
import { COURSES } from "@/lib/sampleData";
import { CertificateTemplate } from "@/types/hr";
import { generateCertificatePdf } from "@/lib/pdfGenerator";

const TEMPLATES: { id: CertificateTemplate; label: string }[] = [
  { id: "modern", label: "Modern Blue" },
  { id: "classic", label: "Classic Navy" },
  { id: "executive", label: "Executive Gold" },
];

export default function CertificateCenterPage() {
  const { state, issueCertificate } = useHR();
  const [template, setTemplate] = useState<CertificateTemplate>("modern");
  const [learnerName, setLearnerName] = useState(state.profile.name);
  const [courseName, setCourseName] = useState(COURSES[0].title);
  const [completionDate, setCompletionDate] = useState("2026-12-21");

  const [previewSvg, setPreviewSvg] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [renderedKey, setRenderedKey] = useState("");
  const certificateKey = JSON.stringify([template, learnerName, courseName, completionDate, state.profile.companyName]);

  useEffect(() => {
    let cancelled = false;
    const build = async () => {
      let svg = "";
      try {
        const bytes = await generateCertificatePdf({
          template,
          learnerName,
          courseName,
          completionDate,
          companyName: state.profile.companyName,
        }, (value) => { svg = value; });
        if (cancelled) return;
        setPdfBytes(bytes);
        setRenderedKey(JSON.stringify([template, learnerName, courseName, completionDate, state.profile.companyName]));
        setPreviewSvg(svg);
        setPreviewError(null);
      } catch {
        if (cancelled) return;
        setPdfBytes(null);
        setPreviewSvg(null);
        setPreviewError("Could not render the certificate. Check the details and try again.");
      }
    };

    const t = setTimeout(build, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [
    template,
    learnerName,
    courseName,
    completionDate,
    state.profile.companyName,
  ]);

  const handleGenerateAndDownload = () => {
    if (!pdfBytes || renderedKey !== certificateKey) return;
    issueCertificate({
      template,
      learnerName,
      courseName,
      completionDate,
    });
    const blob = new Blob([new Uint8Array(pdfBytes)], {
      type: "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${learnerName.toLowerCase().replace(/\s+/g, "-") || "learner"}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#172033]">
              Certificate Generator
            </h2>
            <p className="text-xs text-slate-500">
              Select a template, customize details, and download an official PDF
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Certificate Template
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    template === t.id
                      ? "bg-[#172554] text-white border-[#172554]"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Learner Name
            </label>
            <input
              type="text"
              value={learnerName}
              onChange={(e) => setLearnerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Course Name
            </label>
            <select
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {COURSES.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Completion Date
            </label>
            <input
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerateAndDownload}
            disabled={!pdfBytes || renderedKey !== certificateKey}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Save & Download Certificate PDF
          </button>
        </div>

        {/* Right: Live Preview */}
        <div className="min-w-0 bg-white rounded-2xl p-3 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col">
          <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100 text-sm font-semibold text-[#172033]">
            <Award className="w-4 h-4 text-[#2563EB]" />
            Live Certificate Preview
          </div>
          {previewSvg ? (
            <div
              className="w-full rounded-xl bg-slate-100 p-2 sm:p-4 [&>svg]:block [&>svg]:w-full [&>svg]:h-auto [&>svg]:bg-white [&>svg]:shadow-sm"
              dangerouslySetInnerHTML={{ __html: previewSvg }}
            />
          ) : (
            <div className="p-4 text-sm text-slate-500">
              {previewError || "Rendering certificate..."}
            </div>
          )}
        </div>
      </div>

      {/* Certificate History */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <h3 className="text-base font-bold text-[#172033] mb-4 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-[#2563EB]" />
          Issued Certificate History
        </h3>
        <div className="space-y-3 sm:hidden">
          {state.certificates.map((cert) => (
            <div key={cert.id} className="rounded-xl border border-slate-200 p-3 text-sm">
              <p className="font-semibold text-slate-800">{cert.learnerName}</p>
              <p className="mt-1 text-slate-600">{cert.courseName}</p>
              <p className="mt-2 text-xs text-slate-500 capitalize">{cert.template} · {cert.completionDate}</p>
            </div>
          ))}
        </div>
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Learner</th>
                <th className="py-2.5 pr-4">Course</th>
                <th className="py-2.5 pr-4">Template</th>
                <th className="py-2.5">Completion Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.certificates.map((cert) => (
                <tr key={cert.id}>
                  <td className="py-3 pr-4 font-semibold text-[#172033]">
                    {cert.learnerName}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">
                    {cert.courseName}
                  </td>
                  <td className="py-3 pr-4 capitalize text-slate-500">
                    {cert.template}
                  </td>
                  <td className="py-3 text-slate-500">{cert.completionDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
