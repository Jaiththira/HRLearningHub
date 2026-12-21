"use client";

import React, { useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCcw,
  UserCheck,
  ArrowRight,
} from "lucide-react";
import { SIMULATION_SCENARIOS } from "@/lib/sampleData";
import { useHR } from "@/context/HRContext";

const CATEGORIES = [
  "All",
  "Onboarding",
  "Promotion",
  "Department Transfer",
  "Performance Discussion",
  "Offboarding",
];

export default function EmployeeSimulatorPage() {
  const { state, completeScenario } = useHR();
  const [category, setCategory] = useState("All");
  const [activeScenarioId, setActiveScenarioId] = useState(
    SIMULATION_SCENARIOS[0].id
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const filteredScenarios = SIMULATION_SCENARIOS.filter(
    (s) => category === "All" || s.category === category
  );

  const scenario =
    SIMULATION_SCENARIOS.find((s) => s.id === activeScenarioId) ||
    SIMULATION_SCENARIOS[0];
  const currentStep = scenario.steps[stepIndex];
  const selectedOption = currentStep?.options.find(
    (o) => o.id === selectedOptionId
  );

  const handleSelectScenario = (id: string) => {
    setActiveScenarioId(id);
    setStepIndex(0);
    setSelectedOptionId(null);
  };

  const handleNextStep = () => {
    if (stepIndex < scenario.steps.length - 1) {
      setStepIndex((i) => i + 1);
      setSelectedOptionId(null);
    } else {
      completeScenario(scenario.id, scenario.title);
    }
  };

  const handleResetScenario = () => {
    setStepIndex(0);
    setSelectedOptionId(null);
  };

  const isScenarioCompleted = state.completedScenarioIds.includes(scenario.id);
  const isLastStep = stepIndex === scenario.steps.length - 1;

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              category === cat
                ? "bg-[#2563EB] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario List */}
        <div className="space-y-3">
          {filteredScenarios.map((s) => {
            const done = state.completedScenarioIds.includes(s.id);
            const active = s.id === scenario.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectScenario(s.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? "bg-white border-[#2563EB] ring-2 ring-blue-100 shadow-xs"
                    : "bg-white border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-semibold">
                    {s.category}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[#172033]">{s.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {s.employeeName} • {s.employeeRole}
                </p>
              </button>
            );
          })}
        </div>

        {/* Interactive Simulator */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                {scenario.category} Scenario
              </span>
              <h2 className="text-xl font-bold text-[#172033] mt-1">
                {scenario.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                Employee: {scenario.employeeName} ({scenario.employeeRole})
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetScenario}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-sm text-[#172033] leading-relaxed">
            <span className="font-semibold text-[#172554]">Situation: </span>
            {scenario.context}
          </div>

          {currentStep && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#172033]">
                  Decision {stepIndex + 1} of {scenario.steps.length}:{" "}
                  {currentStep.prompt}
                </h3>
              </div>

              <div className="space-y-2.5">
                {currentStep.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={selectedOptionId !== null}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                        isSelected
                          ? opt.isOptimal
                            ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                            : "bg-rose-50 border-rose-400 text-rose-950"
                          : "bg-white border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/30 disabled:opacity-60"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {selectedOption && (
                <div
                  className={`rounded-xl p-4 border flex items-start gap-3 ${
                    selectedOption.isOptimal
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  }`}
                >
                  {selectedOption.isOptimal ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-2 flex-1">
                    <p className="text-sm font-semibold">
                      {selectedOption.isOptimal
                        ? "Best-Practice HR Decision"
                        : "Room for Improvement"}{" "}
                      • Impact Score: {selectedOption.impactScore}/100
                    </p>
                    <p className="text-sm">{selectedOption.feedback}</p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172554] text-white text-xs font-semibold hover:bg-blue-950"
                      >
                        {isLastStep
                          ? isScenarioCompleted
                            ? "Scenario Completed"
                            : "Complete Scenario"
                          : "Next Decision"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
