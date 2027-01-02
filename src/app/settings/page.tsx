"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Camera, CheckCircle2, RotateCcw, Save, Settings2, UserRound, Database, AlertTriangle, Mail, Phone, Contact, BriefcaseBusiness, CalendarDays, Globe, UsersRound, House, BookOpen, ClipboardList, FileText, Award, GraduationCap, Activity } from "lucide-react";
import { useHR } from "@/context/HRContext";
import { CompanyWorkspace } from "@/components/CompanyWorkspace";
import { UserProfile } from "@/types/hr";

const DEPARTMENTS = ["Human Resources", "Information Technology", "Finance & Accounts", "Sales & Marketing", "Operations", "Production", "Quality Assurance", "Administration", "Customer Support", "Research & Development", "Engineering"];
const INPUT = "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-2 focus:outline-teal-600";
const FIELD_INPUT = `${INPUT} pl-10`;
const LABEL = "mb-1 block text-xs font-semibold text-slate-600";
type Section = "profile" | "workspace" | "data";

function DefaultAvatar() {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label="Default profile illustration" className="h-28 w-28 rounded-full bg-sky-100 sm:h-32 sm:w-32">
      <defs><clipPath id="avatar-circle"><circle cx="60" cy="60" r="60" /></clipPath></defs>
      <g clipPath="url(#avatar-circle)">
        <circle cx="60" cy="60" r="60" fill="#ccecf6" />
        <path d="M15 123 Q20 91 46 86 L74 86 Q100 92 107 123" fill="#203956" />
        <path d="M45 85 L60 105 L75 85 L68 79 L52 79Z" fill="#e6aa86" />
        <path d="M44 86 L60 103 L76 86 L69 120 L51 120Z" fill="#f8fafc" />
        <path d="M56 99 L64 99 L66 106 L62 121 L57 121 L54 106Z" fill="#087f8c" />
        <path d="M43 84 L55 119 L36 101 L42 96 L35 91Z M77 84 L65 119 L84 101 L78 96 L85 91Z" fill="#345372" />
        <ellipse cx="60" cy="57" rx="21" ry="27" fill="#efb992" />
        <path d="M39 58 Q34 38 46 33 Q50 22 64 27 Q83 27 83 45 L79 57 L76 43 Q60 48 48 39 L42 56Z" fill="#293447" />
        <path d="M49 59 h5 M66 59 h5" stroke="#384052" strokeWidth="2" strokeLinecap="round" />
        <path d="M54 72 Q60 77 66 72" fill="none" stroke="#ae675c" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon: typeof UserRound; children: React.ReactNode }) {
  return <label className="block min-w-0"><span className={LABEL}>{label}</span><span className="relative block"><Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-700" />{children}</span></label>;
}

export default function SettingsPage() {
  const { isLoaded } = useHR();
  return isLoaded ? <SettingsContent /> : <p className="p-4 text-sm text-slate-500">Loading settings...</p>;
}

function SettingsContent() {
  const { state, updateProfile, resetAllData } = useHR();
  const [draft, setDraft] = useState<UserProfile>(state.profile);
  const [section, setSection] = useState<Section>("profile");
  const [saved, setSaved] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const change = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    setSaved(false);
  };
  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const errors: Record<string, string> = {};
    const trimmedName = draft.name.trim();
    const trimmedEmail = draft.email.trim();
    const trimmedMobile = (draft.mobileNumber || "").trim();
    const trimmedEmpId = (draft.employeeId || "").trim();

    if (!trimmedName || !/^[a-zA-Z\s]+$/.test(trimmedName)) {
      errors.name = "Full Name must contain letters and spaces only.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (trimmedMobile && !/^\d{10}$/.test(trimmedMobile)) {
      errors.mobileNumber = "Mobile Number must be exactly 10 digits.";
    }
    if (trimmedEmpId && !/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(trimmedEmpId)) {
      errors.employeeId = "Enter a valid Employee ID (e.g., HT-00123).";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSaved(false);
      return;
    }

    setFieldErrors({});
    updateProfile({
      name: trimmedName,
      email: trimmedEmail,
      mobileNumber: trimmedMobile,
      employeeId: trimmedEmpId,
      role: draft.role.trim(),
      department: draft.department,
      joiningDate: draft.joiningDate,
      languagePreference: draft.languagePreference,
      photoDataUrl: draft.photoDataUrl,
    });
    setSaved(true);
  };
  const reset = () => {
    resetAllData();
    setDraft({
      name: "Alex Morgan", role: "HR People Partner", companyName: "Horizon Tech Solutions",
      email: "alex.morgan@horizontech.io", themePreference: "light",
    });
    setConfirmReset(false);
    setSaved(false);
    setSection("profile");
  };
  const loadPhoto = (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 500_000) {
      setPhotoError("Choose a PNG, JPEG or WebP image under 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        change("photoDataUrl", reader.result);
        setPhotoError("");
      }
    };
    reader.onerror = () => setPhotoError("Could not read the image.");
    reader.readAsDataURL(file);
  };
  const menu = [
    { id: "profile" as const, label: "Profile Settings", icon: UserRound },
    { id: "workspace" as const, label: "Company & Workspace", icon: Building2 },
    { id: "data" as const, label: "Local Data", icon: Database },
  ];
  const tools = [
    { href: "/courses", label: "Learning Courses", icon: BookOpen },
    { href: "/recruitment", label: "Recruitment Lab", icon: UsersRound },
    { href: "/documents", label: "Document Builder", icon: FileText },
    { href: "/simulator", label: "Employee Simulator", icon: Activity },
    { href: "/quizzes", label: "Quiz Center", icon: ClipboardList },
    { href: "/certificates", label: "Certificate Center", icon: Award },
    { href: "/trainer", label: "Trainer Dashboard", icon: GraduationCap },
  ];

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-r from-slate-50 via-sky-50 to-teal-100 p-4 sm:p-5">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 h-44 w-80 rotate-[-18deg] rounded-[50%] bg-cyan-200/60" />
        <div className="relative flex items-center gap-3">
        <Settings2 className="h-9 w-9 shrink-0 text-teal-700" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-slate-900">Settings</h2>
          <p className="text-sm text-slate-600">Manage your HR Learning Hub preferences</p>
        </div>
        </div>
        <div className="relative mt-2 flex items-center justify-end gap-2 text-xs font-semibold text-teal-800">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-2 py-1"><House className="h-3.5 w-3.5" /> Settings <span aria-hidden="true">›</span> {menu.find((item) => item.id === section)?.label}</span>
        </div>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Settings menu" className="rounded-2xl border border-slate-200 bg-white p-3">
          <h3 className="mb-3 px-2 font-bold text-slate-800">Settings Menu</h3>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            {menu.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-current={section === id ? "page" : undefined}
                onClick={() => { setSection(id); setSaved(false); }}
                className={`flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold ${section === id ? "bg-teal-100 text-teal-800" : "text-slate-600 hover:bg-slate-50"}`}>
                <span className={`rounded-lg p-1.5 ${id === "profile" ? "bg-teal-100 text-teal-700" : id === "workspace" ? "bg-blue-100 text-blue-700" : "bg-violet-100 text-violet-700"}`}><Icon className="h-4 w-4 shrink-0" /></span>{label}
              </button>
            ))}
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3">
            <h4 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Website Tools</h4>
            <div className="flex flex-wrap gap-1 lg:flex-col">
              {tools.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-800">
                  <span className="rounded-lg bg-sky-50 p-1.5 text-sky-700"><Icon className="h-4 w-4" /></span>{label}
                </Link>
              ))}
            </div>
          </div>
        </nav>
        <section className={section === "workspace" ? "min-w-0" : "min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"}>
          {section === "profile" && (
            <>
              <div className="-mx-4 -mt-4 mb-5 flex items-center gap-3 bg-sky-50 px-4 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
                <span className="rounded-full bg-teal-100 p-2.5 text-teal-700"><UsersRound className="h-6 w-6" /></span>
                <div><h3 className="text-lg font-bold text-slate-900">Profile Settings</h3>
                <p className="text-sm text-slate-500">Update your personal information and profile details.</p></div>
              </div>
              <form onSubmit={save}>
                <div className="grid gap-5 xl:grid-cols-[150px_minmax(0,1fr)]">
                  <div className="flex flex-col items-center gap-3 rounded-xl bg-slate-50 p-4">
                    {draft.photoDataUrl ? (
                      // User-selected local image.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={draft.photoDataUrl} alt="Profile" className="h-24 w-24 rounded-full object-cover" />
                    ) : (
                      <DefaultAvatar />
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-teal-300 px-3 py-2 text-xs font-semibold text-teal-700">
                      <Camera className="h-4 w-4" /> Change Photo
                      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                        onChange={(event) => { loadPhoto(event.target.files?.[0]); event.target.value = ""; }} />
                    </label>
                    {draft.photoDataUrl && <button type="button" className="text-xs text-slate-600 underline" onClick={() => change("photoDataUrl", "")}>Remove Photo</button>}
                    {photoError && <p role="alert" className="text-xs text-rose-700">{photoError}</p>}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Field label="Full Name *" icon={UserRound}><input className={FIELD_INPUT} required value={draft.name} onChange={(e) => change("name", e.target.value.replace(/[^a-zA-Z\s]/g, ""))} /></Field>
                      {fieldErrors.name && <p role="alert" className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>}
                    </div>
                    <div>
                      <Field label="Email Address *" icon={Mail}><input className={FIELD_INPUT} type="email" required value={draft.email} onChange={(e) => change("email", e.target.value)} /></Field>
                      {fieldErrors.email && <p role="alert" className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>}
                    </div>
                    <div>
                      <Field label="Mobile Number" icon={Phone}><input className={FIELD_INPUT} type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={draft.mobileNumber || ""} onChange={(e) => change("mobileNumber", e.target.value.replace(/\D/g, "").slice(0, 10))} /></Field>
                      {fieldErrors.mobileNumber && <p role="alert" className="mt-1 text-xs text-rose-600">{fieldErrors.mobileNumber}</p>}
                    </div>
                    <div>
                      <Field label="Employee ID" icon={Contact}><input className={FIELD_INPUT} placeholder="e.g. HT-00123" value={draft.employeeId || ""} onChange={(e) => change("employeeId", e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))} /></Field>
                      {fieldErrors.employeeId && <p role="alert" className="mt-1 text-xs text-rose-600">{fieldErrors.employeeId}</p>}
                    </div>
                    <Field label="Job Title" icon={BriefcaseBusiness}><input className={FIELD_INPUT} required value={draft.role} onChange={(e) => change("role", e.target.value)} /></Field>
                    <Field label="Department" icon={Building2}><select className={FIELD_INPUT} value={draft.department || ""} onChange={(e) => change("department", e.target.value)}>
                      <option value="">Select department</option>
                      {draft.department && !DEPARTMENTS.includes(draft.department) && <option>{draft.department}</option>}
                      {DEPARTMENTS.map((item) => <option key={item}>{item}</option>)}
                    </select></Field>
                    <Field label="Date of Joining" icon={CalendarDays}><input className={FIELD_INPUT} type="date" value={draft.joiningDate || ""} onChange={(e) => change("joiningDate", e.target.value)} /></Field>
                    <Field label="Language Preference" icon={Globe}><select className={FIELD_INPUT} value={draft.languagePreference || "English"} onChange={(e) => change("languagePreference", e.target.value)}>
                      {["English", "Hindi", "Kannada", "Tamil", "Telugu", "Other"].map((item) => <option key={item}>{item}</option>)}
                    </select></Field>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                  <button type="button" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold" onClick={() => { setDraft(state.profile); setSaved(false); setPhotoError(""); }}>Reset Changes</button>
                  <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white"><Save className="h-4 w-4" /> Save Changes</button>
                </div>
              </form>
            </>
          )}
          {section === "workspace" && <CompanyWorkspace />}
          {section === "data" && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Local Data Management</h3>
              <p className="text-sm text-slate-500">Your courses, candidates, quiz attempts and certificates are stored in this browser.</p>
              {confirmReset ? (
                <div className="space-y-3 rounded-xl bg-rose-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-rose-800"><AlertTriangle className="h-4 w-4" /> Reset all local data and progress?</p>
                  <button type="button" onClick={reset} className="mr-2 rounded-lg bg-rose-700 px-3 py-2 text-sm text-white">Yes, Reset Everything</button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">Cancel</button>
                </div>
              ) : <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"><RotateCcw className="h-4 w-4" /> Reset Sample Data</button>}
            </div>
          )}
          {saved && <p role="status" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Settings saved!</p>}
        </section>
      </div>
    </div>
  );
}
