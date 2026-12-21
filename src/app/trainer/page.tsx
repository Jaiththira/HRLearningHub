"use client";

import React, { useState } from "react";
import { GraduationCap, Users, BookOpen, CheckCircle2 } from "lucide-react";
import { useHR } from "@/context/HRContext";
import { COURSES } from "@/lib/sampleData";

export default function TrainerDashboardPage() {
  const { state, assignCourseToLearner } = useHR();
  const [selectedLearnerId, setSelectedLearnerId] = useState(
    state.learners[0]?.id || ""
  );
  const [selectedCourseId, setSelectedCourseId] = useState(COURSES[0].id);
  const [assignedMsg, setAssignedMsg] = useState("");

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLearnerId || !selectedCourseId) return;
    assignCourseToLearner(selectedLearnerId, selectedCourseId);
    const learner = state.learners.find((l) => l.id === selectedLearnerId);
    const course = COURSES.find((c) => c.id === selectedCourseId);
    setAssignedMsg(
      `Assigned "${course?.title}" to ${learner?.name || "learner"}.`
    );
    setTimeout(() => setAssignedMsg(""), 3000);
  };

  const totalAssigned = state.learners.reduce(
    (acc, l) => acc + l.assignedCourseIds.length,
    0
  );
  const totalCompleted = state.learners.reduce(
    (acc, l) => acc + l.completedCourseIds.length,
    0
  );
  const avgTeamQuiz = Math.round(
    state.learners.reduce((acc, l) => acc + l.avgQuizScore, 0) /
      Math.max(1, state.learners.length)
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Active Learners
            </span>
            <Users className="w-5 h-5 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {state.learners.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Course Completion Rate
            </span>
            <BookOpen className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {totalAssigned > 0
              ? Math.round((totalCompleted / totalAssigned) * 100)
              : 0}
            %
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Team Avg Quiz Score
            </span>
            <GraduationCap className="w-5 h-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {avgTeamQuiz}%
          </p>
        </div>
      </div>

      {/* Assign Course Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <h2 className="text-base font-bold text-[#172033] mb-4">
          Assign Training Course
        </h2>
        <form
          onSubmit={handleAssign}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Select Learner
            </label>
            <select
              value={selectedLearnerId}
              onChange={(e) => setSelectedLearnerId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {state.learners.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.department})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Select Course
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
          >
            Assign Course
          </button>
        </form>
        {assignedMsg && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {assignedMsg}
          </p>
        )}
      </div>

      {/* Learner Progress Table */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <h3 className="text-base font-bold text-[#172033] mb-4">
          Learner Progress Report
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Learner</th>
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4">Assigned</th>
                <th className="py-2.5 pr-4">Completed</th>
                <th className="py-2.5 pr-4">Avg Quiz</th>
                <th className="py-2.5">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.learners.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#172033]">{l.name}</p>
                    <p className="text-xs text-slate-500">{l.email}</p>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{l.department}</td>
                  <td className="py-3 pr-4 text-slate-600">
                    {l.assignedCourseIds.length}
                  </td>
                  <td className="py-3 pr-4 text-emerald-600 font-semibold">
                    {l.completedCourseIds.length}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#2563EB]">
                    {l.avgQuizScore}%
                  </td>
                  <td className="py-3 text-slate-500">{l.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
