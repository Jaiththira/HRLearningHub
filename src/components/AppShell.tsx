"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  Sparkles,
  HelpCircle,
  Award,
  GraduationCap,
  Settings,
  Menu,
  X,
  Bell,
  Building2,
} from "lucide-react";
import { useHR } from "@/context/HRContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Learning Courses", icon: BookOpen },
  { href: "/recruitment", label: "Recruitment Lab", icon: Users },
  { href: "/documents", label: "Document Builder", icon: FileText },
  { href: "/simulator", label: "Employee Simulator", icon: Sparkles },
  { href: "/quizzes", label: "Quiz Center", icon: HelpCircle },
  { href: "/certificates", label: "Certificate Center", icon: Award },
  { href: "/trainer", label: "Trainer Dashboard", icon: GraduationCap },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0 });
  }, [pathname]);
  const { state } = useHR();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = state.profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )
  );
  const currentNav = NAV_ITEMS[activeIndex] || NAV_ITEMS[0];

  const bgClass =
    state.profile.themePreference === "slate"
      ? "bg-[#DDF0F4]"
      : "bg-[#E2F4F8]";

  return (
    <div className={`h-screen h-dvh overflow-hidden flex ${bgClass} text-[#1E293B]`}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed Left Teal Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#189A99] text-white flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:relative lg:h-full lg:shrink-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-white"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/hrs-logo.png"
              alt="HRS Logo"
              className="h-9 w-auto object-contain rounded-md bg-white p-0.5 shadow-sm"
            />
            <span className="text-base">HR Learning Hub</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 pl-3 pr-0 py-4 overflow-y-auto">
          <div className="relative space-y-1.5">
            {/* Animated Curved Active-Page Highlight */}
            <div
              aria-hidden="true"
              style={{
                transform: `translateY(${activeIndex * 46}px)`,
              }}
              className="absolute left-0 right-0 h-[40px] bg-white rounded-l-full shadow-sm transition-transform duration-300 ease-out pointer-events-none"
            />
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`relative z-10 h-[40px] flex items-center gap-3 px-4 rounded-l-full text-sm transition-colors duration-200 ${
                    active
                      ? "text-[#13807F] font-semibold"
                      : "text-teal-50/90 hover:text-white mr-3"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-white/15">
          <div className="rounded-2xl bg-white/15 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white text-[#189A99] flex items-center justify-center text-xs font-bold shrink-0">
              {initials || "HR"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {state.profile.name}
              </p>
              <p className="text-xs text-teal-100 truncate">
                {state.profile.role}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 lg:p-3">
        <div className="flex-1 min-h-0 flex flex-col bg-[#F2FBF9] lg:rounded-3xl shadow-sm border border-teal-100/80 overflow-hidden">
          <header className="h-16 shrink-0 bg-white border-b border-slate-100 px-4 sm:px-7 flex items-center justify-between z-30">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-teal-50"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-[#1E293B] tracking-tight">
                  {currentNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F7F7] text-[#13807F] text-xs font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                <span>{state.profile.companyName}</span>
              </div>
              <Link
                href="/settings"
                className="p-2 rounded-xl text-slate-500 hover:bg-teal-50 hover:text-[#189A99] transition-colors relative"
                title="Notifications & Settings"
              >
                <Bell className="w-5 h-5" />
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] absolute top-2 right-2" />
              </Link>
            </div>
          </header>

        <main ref={mainRef} className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
            {children}
          </div>
          </main>
        </div>
      </div>
    </div>
  );
}
