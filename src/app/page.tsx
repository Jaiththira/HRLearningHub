"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Award,
  TrendingUp,
  ArrowRight,
  Users,
  FileText,
  Sparkles,
  HelpCircle,
  Clock,
} from "lucide-react";
import { useHR } from "@/context/HRContext";
import { COURSES } from "@/lib/sampleData";
import { WelcomeScreen } from "@/components/WelcomeScreen";

export default function DashboardPage() {
  const { state } = useHR();

  const totalLessons = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);
  const completedLessonsCount = state.completedLessonIds.length;

  const courseStats = COURSES.map((course) => {
    const done = course.lessons.filter((l) =>
      state.completedLessonIds.includes(l.id)
    ).length;
    const pct = Math.round((done / course.lessons.length) * 100);
    return { course, done, total: course.lessons.length, pct };
  });

  const completedCoursesCount = courseStats.filter((c) => c.pct === 100).length;

  const avgQuizScore =
    state.quizAttempts.length > 0
      ? Math.round(
          state.quizAttempts.reduce((acc, q) => acc + q.percentage, 0) /
            state.quizAttempts.length
        )
      : 0;

  const continueCourses = courseStats
    .filter((c) => c.pct < 100)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <WelcomeScreen />
      {/* Welcome Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#13807F] via-[#189A99] to-[#2BB5B4] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-teal-100 text-xs font-semibold uppercase tracking-wider">
              {state.profile.companyName} • HR Academy
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {state.profile.name}
            </h2>
            <p className="text-teal-50 text-sm max-w-xl">
              Continue building practical HR mastery across recruitment,
              employee relations, compliance documentation, and people
              analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#13807F] text-sm font-semibold hover:bg-teal-50 transition-colors shadow-xs"
            >
              <BookOpen className="w-4 h-4" />
              Browse Courses
            </Link>
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 text-white text-sm font-semibold hover:bg-white/25 transition-colors border border-white/25"
            >
              <FileText className="w-4 h-4" />
              Create HR Letter
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Courses Completed
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {completedCoursesCount}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {COURSES.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Structured HR tracks
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Lessons Completed
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {completedLessonsCount}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {totalLessons}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {Math.round((completedLessonsCount / totalLessons) * 100)}% overall
            completion
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Quiz Performance
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {avgQuizScore}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {state.quizAttempts.length} quiz attempts
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Certificates Earned
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {state.certificates.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Ready to download as PDF
          </p>
        </div>
      </section>

      {/* Chart & Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Training Progress Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-[#172033]">
                Training Progress by Course
              </h3>
              <p className="text-xs text-slate-500">
                Real-time lesson completion across your HR curriculum
              </p>
            </div>
            <Link
              href="/courses"
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {courseStats.map(({ course, done, total, pct }) => (
              <div key={course.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#172033] truncate pr-4">
                    {course.title}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 shrink-0">
                    {done}/{total} lessons ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(pct, 4)}%`,
                      backgroundColor: course.accentColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#172033]">
              Quick Actions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Jump directly into hands-on HR practice
            </p>
            <div className="space-y-2.5">
              <Link
                href="/recruitment"
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Recruitment Lab
                    </p>
                    <p className="text-xs text-slate-500">
                      {state.candidates.length} active candidates
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
              </Link>

              <Link
                href="/documents"
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Document Builder
                    </p>
                    <p className="text-xs text-slate-500">
                      Offer, Appointment & Relieving PDFs
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
              </Link>

              <Link
                href="/simulator"
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Employee Simulator
                    </p>
                    <p className="text-xs text-slate-500">
                      Practice real workplace scenarios
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
              </Link>

              <Link
                href="/quizzes"
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Quiz Center
                    </p>
                    <p className="text-xs text-slate-500">
                      Test your HR knowledge
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Learning & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-semibold text-[#172033] mb-4">
            Continue Learning
          </h3>
          {continueCourses.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-emerald-50 text-emerald-800 text-sm">
              Congratulations! You have completed all available courses.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {continueCourses.map(({ course, pct, done, total }) => (
                <Link
                  key={course.id}
                  href={`/courses?course=${course.id}`}
                  className="rounded-xl border border-slate-200 p-4 hover:border-[#2563EB] hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white mb-2.5"
                      style={{ backgroundColor: course.accentColor }}
                    >
                      {course.category}
                    </span>
                    <h4 className="font-semibold text-sm text-[#172033] line-clamp-2">
                      {course.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {done} of {total} lessons
                    </p>
                  </div>
                  <div className="mt-4">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(pct, 6)}%`,
                          backgroundColor: course.accentColor,
                        }}
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#2563EB] flex items-center gap-1">
                      Resume <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-semibold text-[#172033] mb-4">
            Recent Activity
          </h3>
          <div className="space-y-3.5">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-[#172033] leading-snug">
                    {act.title}
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {act.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
