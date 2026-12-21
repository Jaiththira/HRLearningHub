"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  HelpCircle,
  Trophy,
} from "lucide-react";
import { QUIZ_QUESTIONS } from "@/lib/sampleData";
import { useHR } from "@/context/HRContext";

const CATEGORIES = [
  "All",
  "Recruitment",
  "Compliance",
  "Performance",
  "Compensation",
  "Employee Relations",
];

export default function QuizCenterPage() {
  const { state, recordQuizAttempt } = useHR();
  const [category, setCategory] = useState("All");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(() => {
    return QUIZ_QUESTIONS.filter(
      (q) => category === "All" || q.category === category
    );
  }, [category]);

  const currentQ = questions[currentIdx];

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (questions.length === 0) return;
    let score = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) score++;
    }
    const percentage = Math.round((score / questions.length) * 100);
    recordQuizAttempt({
      category,
      score,
      total: questions.length,
      percentage,
    });
    setSubmitted(true);
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
  };

  const scoreCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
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
        {submitted && (
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172554] text-white text-xs font-semibold hover:bg-blue-950"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry Quiz
          </button>
        )}
      </div>

      {/* Main Quiz Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          {submitted ? (
            <div className="space-y-6">
              <div className="rounded-2xl bg-gradient-to-r from-[#172554] to-[#2563EB] text-white p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                    Quiz Results • {category}
                  </p>
                  <h2 className="text-2xl font-bold mt-1">
                    You scored {scoreCount} / {questions.length} (
                    {Math.round((scoreCount / questions.length) * 100)}%)
                  </h2>
                </div>
                <Trophy className="w-10 h-10 text-amber-300" />
              </div>

              <div className="space-y-4">
                {questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        isCorrect
                          ? "bg-emerald-50/50 border-emerald-200"
                          : "bg-rose-50/50 border-rose-200"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1.5">
                          <p className="text-sm font-semibold text-[#172033]">
                            {idx + 1}. {q.question}
                          </p>
                          <p className="text-xs text-slate-600">
                            Correct Answer:{" "}
                            <span className="font-semibold text-emerald-700">
                              {q.options[q.correctIndex]}
                            </span>
                          </p>
                          <p className="text-xs text-slate-600 bg-white/80 p-2.5 rounded-lg border border-slate-200/60">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : currentQ ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5 text-[#2563EB]">
                  <HelpCircle className="w-4 h-4" />
                  {currentQ.category}
                </span>
                <span>
                  Question {currentIdx + 1} of {questions.length}
                </span>
              </div>

              <h2 className="text-lg font-bold text-[#172033]">
                {currentQ.question}
              </h2>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, i) => {
                  const selected = answers[currentQ.id] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setAnswers({ ...answers, [currentQ.id]: i })
                      }
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                        selected
                          ? "bg-blue-50 border-[#2563EB] text-[#172554] font-medium"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 disabled:opacity-40"
                >
                  Previous
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-xl bg-[#172554] text-white text-sm font-semibold hover:bg-blue-950"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-5 py-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Quiz History */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4 h-fit">
          <h3 className="text-base font-bold text-[#172033]">Quiz History</h3>
          {state.quizAttempts.length === 0 ? (
            <p className="text-sm text-slate-500">No quiz attempts yet.</p>
          ) : (
            <div className="space-y-3">
              {state.quizAttempts.map((att) => (
                <div
                  key={att.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      {att.category}
                    </p>
                    <p className="text-xs text-slate-500">{att.date}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      att.percentage >= 80
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {att.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
