"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Search,
  User,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { COURSES } from "@/lib/sampleData";
import { useHR } from "@/context/HRContext";
import { Course } from "@/types/hr";

const CATEGORIES = [
  "All",
  "Recruitment",
  "Onboarding",
  "Compliance",
  "Performance",
  "Compensation",
  "Employee Relations",
] as const;

export default function CoursesPage() {
  const { state, toggleLessonComplete } = useHR();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);

  const filteredCourses = useMemo(() => {
    return COURSES.filter((c) => {
      const matchesCat = category === "All" || c.category === category;
      const q = search.toLowerCase();
      const matchesSearch =
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [search, category]);

  const selectedCourse: Course | undefined = useMemo(
    () => COURSES.find((c) => c.id === selectedCourseId),
    [selectedCourseId]
  );

  if (selectedCourse) {
    const activeLesson =
      selectedCourse.lessons[activeLessonIndex] || selectedCourse.lessons[0];
    const completedInCourse = selectedCourse.lessons.filter((l) =>
      state.completedLessonIds.includes(l.id)
    ).length;
    const pct = Math.round(
      (completedInCourse / selectedCourse.lessons.length) * 100
    );
    const isLessonDone = state.completedLessonIds.includes(activeLesson.id);

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            setSelectedCourseId(null);
            setActiveLessonIndex(0);
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#2563EB]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Course Catalog
        </button>

        {/* Course Header */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white mb-2"
                style={{ backgroundColor: selectedCourse.accentColor }}
              >
                {selectedCourse.category} • {selectedCourse.level}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                {selectedCourse.title}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Instructor: {selectedCourse.instructor} •{" "}
                {selectedCourse.duration}
              </p>
            </div>
            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>Course Progress</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: selectedCourse.accentColor,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lesson Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lesson List */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2 h-fit">
            <h3 className="text-sm font-semibold text-[#172033] px-2 py-1">
              Lessons ({completedInCourse}/{selectedCourse.lessons.length})
            </h3>
            {selectedCourse.lessons.map((lesson, idx) => {
              const done = state.completedLessonIds.includes(lesson.id);
              const active = idx === activeLessonIndex;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl flex items-start gap-3 transition-colors ${
                    active
                      ? "bg-blue-50 border border-blue-200"
                      : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#172033]">
                      {idx + 1}. {lesson.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lesson.duration}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Lesson Content */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                  Lesson {activeLessonIndex + 1} of{" "}
                  {selectedCourse.lessons.length}
                </p>
                <h3 className="text-xl font-bold text-[#172033] mt-1">
                  {activeLesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  toggleLessonComplete(activeLesson.id, activeLesson.title)
                }
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isLessonDone
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                    : "bg-[#2563EB] text-white hover:bg-blue-700"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isLessonDone ? "Completed" : "Mark as Complete"}
              </button>
            </div>

            <p className="text-sm text-slate-600 italic">
              {activeLesson.summary}
            </p>

            <div className="space-y-3 text-sm text-[#172033] leading-relaxed">
              {activeLesson.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4 space-y-2">
              <p className="text-xs font-semibold text-[#172554] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                Key Takeaways
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                {activeLesson.keyTakeaways.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={activeLessonIndex === 0}
                onClick={() => setActiveLessonIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Previous Lesson
              </button>
              <button
                type="button"
                disabled={
                  activeLessonIndex === selectedCourse.lessons.length - 1
                }
                onClick={() =>
                  setActiveLessonIndex((i) =>
                    Math.min(selectedCourse.lessons.length - 1, i + 1)
                  )
                }
                className="px-4 py-2 rounded-xl bg-[#172554] text-white text-sm font-medium disabled:opacity-40 hover:bg-blue-950"
              >
                Next Lesson
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search HR courses, topics, or instructors..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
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
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-[#172033]">No courses found</p>
          <p className="text-sm text-slate-500 mt-1">
            Try adjusting your search or category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const done = course.lessons.filter((l) =>
              state.completedLessonIds.includes(l.id)
            ).length;
            const pct = Math.round((done / course.lessons.length) * 100);

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  {/* Illustration Banner */}
                  <div
                    className="h-28 p-5 flex items-end justify-between text-white"
                    style={{
                      background: `linear-gradient(135deg, #172554 0%, ${course.accentColor} 100%)`,
                    }}
                  >
                    <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold">
                      {course.category}
                    </span>
                    <BookOpen className="w-8 h-8 text-white/80" />
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{course.level}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.duration}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#172033]">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {course.description}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                      <User className="w-3.5 h-3.5" />
                      {course.instructor}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>
                        {done}/{course.lessons.length} lessons
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: course.accentColor,
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                  >
                    {pct === 0
                      ? "Start Course"
                      : pct === 100
                        ? "Review Course"
                        : "Continue Learning"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
