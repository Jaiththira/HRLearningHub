"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Building2, Globe, Laptop, MapPin, Network, Palette, Pencil, Save, X } from "lucide-react";
import { useHR } from "@/context/HRContext";
import { UserProfile, WorkspaceDetails } from "@/types/hr";
import { validateWorkspaceField, workspaceOptions } from "@/lib/workspaceFields";

const DEFAULTS: WorkspaceDetails = {
  companyEmail: "hr@horizontech.io",
  companyPhone: "+1 (555) 234-5678",
  companyWebsite: "www.horizontech.io",
  companyAddress: "100 Innovation Drive, Suite 400, San Francisco, CA",
  departmentName: "Human Resources", departmentCode: "HR001", departmentHead: "Alex Morgan", designation: "HR People Partner",
  branchName: "San Francisco Headquarters", branchCode: "SF001", branchLocation: "San Francisco, CA",
  branchManager: "Alex Morgan", branchContact: "+1 (555) 234-5678",
  workspaceName: "HR Learning Workspace", workspaceId: "", workspaceOwner: "",
  country: "United States", region: "California", timezone: "America/Los_Angeles", currency: "USD ($)", dateFormat: "MM/DD/YYYY",
  workspaceLanguage: "English", portalName: "HR Learning Hub", brandColor: "#008080", logoDataUrl: "",
};

type Key = keyof WorkspaceDetails | "companyName" | "themePreference";
type Values = WorkspaceDetails & Pick<UserProfile, "companyName" | "themePreference">;
type Field = { key: Key; label: string; type?: "email" | "tel" | "color" | "theme"; required?: boolean };
type Card = { title: string; icon: typeof Building2; fields: Field[] };

const CARDS: Card[] = [
  { title: "Company Profile", icon: Building2, fields: [
    { key: "companyName", label: "Company Name", required: true }, { key: "companyEmail", label: "Official Email", type: "email" },
    { key: "companyPhone", label: "Phone", type: "tel" }, { key: "companyWebsite", label: "Website" },
    { key: "companyAddress", label: "Address" },
  ] },
  { title: "Organization Structure", icon: Network, fields: [
    { key: "departmentName", label: "Department" }, { key: "departmentCode", label: "Department Code" },
    { key: "departmentHead", label: "Department Head" }, { key: "designation", label: "Designation" },
  ] },
  { title: "Branch Management", icon: MapPin, fields: [
    { key: "branchName", label: "Branch Name" }, { key: "branchCode", label: "Branch Code" },
    { key: "branchLocation", label: "Location" }, { key: "branchManager", label: "Manager" },
    { key: "branchContact", label: "Contact", type: "tel" },
  ] },
  { title: "Workspace Management", icon: Laptop, fields: [
    { key: "workspaceName", label: "Workspace Name" }, { key: "workspaceId", label: "Workspace ID" },
    { key: "workspaceOwner", label: "Workspace Owner" },
  ] },
  { title: "Regional Settings", icon: Globe, fields: [
    { key: "country", label: "Country" }, { key: "region", label: "State / Region" },
    { key: "timezone", label: "Timezone" }, { key: "currency", label: "Currency" },
    { key: "dateFormat", label: "Date Format" }, { key: "workspaceLanguage", label: "Language" },
  ] },
  { title: "Branding & Customization", icon: Palette, fields: [
    { key: "portalName", label: "Portal Name" }, { key: "brandColor", label: "Brand Color", type: "color" },
    { key: "themePreference", label: "Background Theme", type: "theme" },
  ] },
];

function getValues(profile: UserProfile): Values {
  const values = { ...DEFAULTS, workspaceOwner: profile.name, ...profile.workspaceDetails,
    companyName: profile.companyName, themePreference: profile.themePreference };
  // Earlier versions could save empty strings for these cards. Fill those once
  // while preserving any details the user has already entered.
  if (!profile.workspaceDefaultsVersion) {
    for (const key of SAMPLE_KEYS) {
      if (!values[key]?.trim()) values[key] = DEFAULTS[key];
    }
  }
  return values;
}

const SAMPLE_KEYS: (keyof WorkspaceDetails)[] = [
  "departmentName", "departmentCode", "departmentHead", "designation",
  "branchName", "branchCode", "branchLocation", "branchManager", "branchContact",
  "country", "region", "timezone", "currency", "dateFormat", "workspaceLanguage",
];

function displayValue(values: Values, key: Key) {
  if (key === "themePreference") return values[key] === "light" ? "Soft Blue" : "Cool Slate";
  return values[key] || "Not configured";
}

export function CompanyWorkspace() {
  const { state, updateProfile } = useHR();
  const values = getValues(state.profile);
  const [editing, setEditing] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <div className="@container space-y-4">
      <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-teal-700 to-teal-500 p-5 text-white">
        <Building2 className="h-10 w-10 shrink-0" />
        <div><h3 className="text-xl font-bold sm:text-2xl">Company & Workspace</h3>
          <p className="mt-1 text-sm text-teal-50">Manage company details and workspace preferences</p></div>
      </div>
      <p className="text-xs text-slate-600">Unconfigured sections use editable sample details. Verify the names, codes and contact information for your organization.</p>
      <div className="grid grid-cols-1 gap-3 @min-[760px]:grid-cols-2">
        {CARDS.map(({ title, icon: Icon, fields }, index) => (
          <article key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-3">
              <Icon className="h-5 w-5 shrink-0 text-teal-700" />
              <h4 className="min-w-0 flex-1 text-sm font-bold text-slate-800">{index + 1}. {title}</h4>
              <button type="button" onClick={() => { setEditing(index); setSaved(false); }}
                aria-label={`Edit ${title}`} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            </div>
            <div className="flex items-start gap-3">
              <div className="hidden h-20 w-16 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 sm:flex">
                {(index === 0 || index === 5) && values.logoDataUrl
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={values.logoDataUrl} alt="Company logo" className="max-h-full max-w-full rounded-lg object-contain" />
                  : <Icon className="h-9 w-9" />}
              </div>
              <dl className="min-w-0 flex-1 space-y-1.5 text-xs">
                {fields.map(({ key, label }) => (
                  <div key={key} className="grid grid-cols-[minmax(90px,0.85fr)_minmax(0,1.15fr)] gap-2">
                    <dt className="font-semibold text-slate-500">{label}</dt>
                    <dd className="break-words text-slate-800">{displayValue(values, key)}</dd>
                  </div>
                ))}
                {index === 3 && <><div className="flex justify-between gap-2"><dt className="text-slate-500">Storage</dt><dd>Local browser</dd></div></>}
              </dl>
            </div>
          </article>
        ))}
      </div>
      {saved && <p role="status" className="text-sm font-semibold text-teal-700">Workspace changes saved.</p>}
      {editing !== null && <EditCard index={editing} initial={values} onClose={() => setEditing(null)} onSave={(next) => {
        const patch: Partial<UserProfile> = {};
        const workspaceDetails = { ...state.profile.workspaceDetails };
        if (!state.profile.workspaceDefaultsVersion) {
          for (const key of SAMPLE_KEYS) workspaceDetails[key] = values[key];
          patch.workspaceDefaultsVersion = 1;
        }
        for (const { key } of CARDS[editing].fields) {
          if (key === "companyName") patch.companyName = next.companyName.trim();
          else if (key === "themePreference") patch.themePreference = next.themePreference;
          else workspaceDetails[key] = next[key].trim();
        }
        if (editing === 5) workspaceDetails.logoDataUrl = next.logoDataUrl;
        patch.workspaceDetails = workspaceDetails;
        updateProfile(patch);
        setEditing(null);
        setSaved(true);
      }} />}
    </div>
  );
}

function EditCard({ index, initial, onClose, onSave }: {
  index: number; initial: Values; onClose: () => void; onSave: (values: Values) => void;
}) {
  const [draft, setDraft] = useState(() => {
    if (index !== 0) return initial;
    const digits = initial.companyPhone.replace(/\D/g, "");
    const phone = digits.length === 11 && initial.companyPhone.trim().startsWith("+1")
      ? digits.slice(1) : digits;
    return { ...initial, companyPhone: phone.length === 10 ? phone : initial.companyPhone };
  });
  const [logoError, setLogoError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const card = CARDS[index];
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const loadLogo = (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 500_000) {
      setLogoError("Choose a PNG, JPEG or WebP image under 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const logoDataUrl = reader.result;
        setDraft((prev) => ({ ...prev, logoDataUrl }));
        setLogoError("");
      }
    };
    reader.onerror = () => setLogoError("Could not read the image.");
    reader.readAsDataURL(file);
  };
  const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800";
  const changeField = (key: Key, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<Key, string>> = {};
    for (const { key } of card.fields) {
      const error = validateWorkspaceField(key, draft[key]);
      if (error) nextErrors[key] = error;
    }
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSave(draft);
  };
  return (
    <dialog ref={dialog} onCancel={onClose} className="fixed inset-0 m-auto max-h-[85vh] w-[min(92vw,480px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-900/40">
      <form noValidate onSubmit={submit} className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">Edit {card.title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        {card.fields.map(({ key, label, type, required }) => {
          const options = workspaceOptions(key);
          const shared = { name: key, "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? `error-${key}` : undefined };
          return (
          <label key={key} className="block space-y-1 text-sm font-semibold">
            <span>{label}{required && " *"}</span>
            {type === "theme" ? (
              <select {...shared} className={inputClass} value={draft.themePreference} onChange={(event) => changeField(key, event.target.value)}>
                <option value="light">Soft Blue</option><option value="slate">Cool Slate</option>
              </select>
            ) : options ? (
              <select {...shared} className={inputClass} value={draft[key]} onChange={(event) => changeField(key, event.target.value)}>
                <option value="">Select {label.toLowerCase()}</option>
                {draft[key] && !options.includes(draft[key]) && (
                  <option value={draft[key]} disabled={!!validateWorkspaceField(key, draft[key])}>{draft[key]}</option>
                )}
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            ) : (
              <input {...shared} className={inputClass} type={type || "text"} required={required} value={draft[key]}
                inputMode={key === "companyPhone" ? "numeric" : undefined}
                placeholder={key === "companyPhone" ? "Enter 10 digits" : undefined}
                maxLength={key === "companyPhone" ? 10 : type === "color" ? undefined : key.endsWith("Code") || key === "workspaceId" ? 32 : 250}
                onChange={(event) => {
                  const raw = event.target.value;
                  const next =
                    key === "companyPhone"
                      ? raw.replace(/\D/g, "").slice(0, 10)
                      : key === "branchContact"
                        ? raw.replace(/[^\d+\-()\s]/g, "")
                        : key === "departmentName" ||
                            key === "departmentHead" ||
                            key === "designation" ||
                            key === "branchName" ||
                            key === "branchManager" ||
                            key === "workspaceOwner"
                          ? raw.replace(/[^a-zA-Z\s]/g, "")
                          : key === "branchLocation"
                            ? raw.replace(/[^a-zA-Z\s,]/g, "")
                            : key === "region"
                              ? raw.replace(/[^a-zA-Z\s,.-]/g, "")
                              : key === "departmentCode" ||
                                key === "branchCode" ||
                                key === "workspaceId"
                              ? raw.toUpperCase().replace(/[^A-Z0-9-]/g, "")
                              : raw;
                  changeField(key, next);
                }} />
            )}
            {errors[key] && <span id={`error-${key}`} role="alert" className="block text-xs font-normal text-rose-700">{errors[key]}</span>}
          </label>
          );
        })}
        {index === 5 && <div className="space-y-2">
          <label className="block text-sm font-semibold">Company Logo
            <input type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block w-full text-sm" onChange={(event) => loadLogo(event.target.files?.[0])} />
          </label>
          {draft.logoDataUrl && <button type="button" className="text-sm text-teal-700 underline" onClick={() => setDraft({ ...draft, logoDataUrl: "" })}>Remove logo</button>}
          {logoError && <p role="alert" className="flex items-center gap-2 text-xs text-rose-700"><AlertTriangle className="h-4 w-4" />{logoError}</p>}
        </div>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">Cancel</button>
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white"><Save className="h-4 w-4" /> Save Changes</button>
        </div>
      </form>
    </dialog>
  );
}
