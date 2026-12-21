"use client";

import React, { useState } from "react";
import { Save, RotateCcw, CheckCircle2, AlertTriangle } from "lucide-react";
import { useHR } from "@/context/HRContext";

export default function SettingsPage() {
  const { state, updateProfile, resetAllData } = useHR();
  const [name, setName] = useState(state.profile.name);
  const [role, setRole] = useState(state.profile.role);
  const [companyName, setCompanyName] = useState(state.profile.companyName);
  const [themePreference, setThemePreference] = useState(
    state.profile.themePreference
  );
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || "Alex Morgan",
      role: role.trim() || "HR People Partner",
      companyName: companyName.trim() || "Horizon Tech Solutions",
      themePreference,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    resetAllData();
    setName("Alex Morgan");
    setRole("HR People Partner");
    setCompanyName("Horizon Tech Solutions");
    setThemePreference("light");
    setConfirmReset(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#172033]">
            Profile & Workspace Settings
          </h2>
          <p className="text-xs text-slate-500">
            Personalize your HR Learning Hub profile and branding
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Role / Title
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Background Theme Preference
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setThemePreference("light")}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                  themePreference === "light"
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                Soft Blue (#F5F7FB)
              </button>
              <button
                type="button"
                onClick={() => setThemePreference("slate")}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                  themePreference === "slate"
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                Cool Slate
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
            >
              <Save className="w-4 h-4" />
              Save Preferences
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                Settings saved!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Local Data Management */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#172033]">
            Local Data Management
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            All courses, candidates, quiz attempts, and certificates are stored
            locally in your browser.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Sample Data
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
            <p className="text-sm font-semibold text-rose-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Are you sure you want to reset all progress and sample data?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                Yes, Reset Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
