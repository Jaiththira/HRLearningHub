"use client";

import React, { useState } from "react";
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
  const pathname = usePathname();
  const { state } = useHR();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = state.profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) || NAV_ITEMS[0];

  const bgClass =
    state.profile.themePreference === "slate"
      ? "bg-slate-100"
      : "bg-[#F5F7FB]";

  return (
    <div className={`min-h-screen flex ${bgClass} text-[#172033]`}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#172554] text-white flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:shrink-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-white"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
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

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-blue-100/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="rounded-xl bg-white/10 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2563EB] flex items-center justify-center text-xs font-bold text-white shrink-0">
              {initials || "HR"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {state.profile.name}
              </p>
              <p className="text-xs text-blue-200 truncate">
                {state.profile.role}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-[#172033]">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-medium">
              <Building2 className="w-3.5 h-3.5" />
              <span>{state.profile.companyName}</span>
            </div>
            <Link
              href="/settings"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#172033] transition-colors relative"
              title="Notifications & Settings"
            >
              <Bell className="w-5 h-5" />
              <span className="w-2 h-2 rounded-full bg-[#2563EB] absolute top-2 right-2" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
