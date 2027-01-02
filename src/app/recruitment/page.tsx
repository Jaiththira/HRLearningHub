"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  Mail,
  Phone,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import { useHR } from "@/context/HRContext";
import { Candidate, CandidateStage } from "@/types/hr";

const STAGES: CandidateStage[] = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Rejected",
];

const DEPARTMENTS = [
  "Human Resources",
  "Information Technology",
  "Finance & Accounts",
  "Sales & Marketing",
  "Operations",
  "Production",
  "Quality Assurance",
  "Administration",
  "Customer Support",
  "Research & Development",
  "Engineering",
];

const JOB_ROLES = [
  "HR Executive",
  "HR Manager",
  "Recruiter",
  "Software Developer",
  "IT Manager",
  "Accountant",
  "Finance Manager",
  "Sales Executive",
  "Sales Manager",
  "Operations Manager",
  "QA Engineer",
];

const STAGE_COLORS: Record<CandidateStage, string> = {
  Applied: "bg-slate-100 text-slate-700",
  Screening: "bg-sky-100 text-sky-700",
  Interview: "bg-blue-100 text-blue-700",
  Offer: "bg-amber-100 text-amber-800",
  Hired: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
};

const EMPTY_FORM: Omit<Candidate, "id"> = {
  name: "",
  email: "",
  phone: "",
  role: "",
  department: "Engineering",
  stage: "Applied",
  experience: "2 years",
  appliedDate: "2026-12-21",
  interviewDate: "",
  interviewTime: "",
  interviewMode: "",
  interviewer: "",
  rating: 4,
  notes: "",
};

export default function RecruitmentLabPage() {
  const { state, addCandidate, updateCandidate, deleteCandidate } = useHR();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Candidate, "id">>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return state.candidates.filter((c) => {
      const matchesStage = stageFilter === "All" || c.stage === stageFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q);
      return matchesStage && matchesSearch;
    });
  }, [state.candidates, search, stageFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (cand: Candidate) => {
    setEditingId(cand.id);
    const { id: _id, ...rest } = cand;
    void _id;
    setForm(rest);
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();

    if (!trimmedName || !trimmedEmail || !form.role.trim()) {
      setFormError("Name, email, and job role are required.");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      setFormError("Full Name must contain letters and spaces only.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (trimmedPhone && !/^\d{10}$/.test(trimmedPhone)) {
      setFormError("Phone number must be exactly 10 digits.");
      return;
    }
    if (editingId) {
      updateCandidate({ id: editingId, ...form });
    } else {
      addCandidate(form);
    }
    setModalOpen(false);
  };

  const handleStageChange = (cand: Candidate, newStage: CandidateStage) => {
    updateCandidate({ ...cand, stage: newStage });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#172033]">
              Candidate Pipeline
            </h2>
            <p className="text-xs text-slate-500">
              Practice screening, scheduling interviews, and making hiring
              decisions
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Candidate
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by candidate name, role, or department..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", ...STAGES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  stageFilter === st
                    ? "bg-[#172554] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Candidate Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-[#172033]">No candidates match</p>
          <p className="text-sm text-slate-500 mt-1">
            Add a new candidate or clear your filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((cand) => (
            <div
              key={cand.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold text-[#172033]">
                      {cand.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STAGE_COLORS[cand.stage]}`}
                    >
                      {cand.stage}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#2563EB] mt-0.5">
                    {cand.role} • {cand.department}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(cand)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#2563EB]"
                    title="Edit candidate"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCandidate(cand.id)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    title="Remove candidate"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {cand.email}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {cand.phone || "N/A"}
                </p>
                {cand.interviewDate && (
                  <p className="flex items-center gap-1.5 sm:col-span-2 text-blue-700 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    Interview: {cand.interviewDate} at{" "}
                    {cand.interviewTime || "TBD"} ({cand.interviewer || "Panel"}
                    )
                  </p>
                )}
              </div>

              {cand.notes && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3">
                  {cand.notes}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-500">
                    Stage:
                  </label>
                  <select
                    value={cand.stage}
                    onChange={(e) =>
                      handleStageChange(cand, e.target.value as CandidateStage)
                    }
                    className="text-xs font-semibold rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {cand.stage !== "Hired" && cand.stage !== "Rejected" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStageChange(cand, "Hired")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Hire
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStageChange(cand, "Rejected")}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#172033]">
                {editingId ? "Edit Candidate" : "Add New Candidate"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value.replace(/[^a-zA-Z\s]/g, ""),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="candidate-role" className="block text-xs font-semibold text-slate-600 mb-1">
                    Job Role *
                  </label>
                  <select
                    id="candidate-role"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    required
                  >
                    <option value="">Select job role</option>
                    {form.role && !JOB_ROLES.includes(form.role) && <option value={form.role}>{form.role}</option>}
                    {JOB_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="candidate-department" className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    id="candidate-department"
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="">Select department</option>
                    {form.department && !DEPARTMENTS.includes(form.department) && <option value={form.department}>{form.department}</option>}
                    {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit phone number"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Stage
                  </label>
                  <select
                    value={form.stage}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stage: e.target.value as CandidateStage,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Interview Date
                  </label>
                  <div className="relative">
                    <input
                      ref={dateInputRef}
                      type="date"
                      value={form.interviewDate || ""}
                      onChange={(e) =>
                        setForm({ ...form, interviewDate: e.target.value })
                      }
                      className="w-full px-3 py-2 pr-9 rounded-xl border border-slate-200 text-sm [&::-webkit-calendar-picker-indicator]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        dateInputRef.current?.showPicker?.();
                        dateInputRef.current?.focus();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Open date picker"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Interview Time
                  </label>
                  <div className="relative">
                    <input
                      ref={timeInputRef}
                      type="time"
                      value={form.interviewTime || ""}
                      onChange={(e) =>
                        setForm({ ...form, interviewTime: e.target.value })
                      }
                      className="w-full px-3 py-2 pr-9 rounded-xl border border-slate-200 text-sm [&::-webkit-calendar-picker-indicator]:hidden"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        timeInputRef.current?.showPicker?.();
                        timeInputRef.current?.focus();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Open time picker"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Interview Mode
                  </label>
                  <select
                    value={form.interviewMode || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        interviewMode: e.target.value as "In Person" | "Online" | "",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="">Select mode</option>
                    <option value="In Person">In Person</option>
                    <option value="Online">Online</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Interviewer
                  </label>
                  <input
                    type="text"
                    placeholder="Interviewer name"
                    value={form.interviewer || ""}
                    onChange={(e) =>
                      setForm({ ...form, interviewer: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
                >
                  {editingId ? "Save Changes" : "Add Candidate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
