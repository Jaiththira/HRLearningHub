"use client";

import React, { useEffect, useRef, useState } from "react";

const CONFETTI_PIECES = [
  { left: "6%", top: "12%", color: "#2563EB", rotate: "18deg", delay: "0s" },
  { left: "14%", top: "28%", color: "#EC4899", rotate: "-24deg", delay: "0.2s" },
  { left: "22%", top: "10%", color: "#7C3AED", rotate: "35deg", delay: "0.4s" },
  { left: "31%", top: "20%", color: "#10B981", rotate: "-12deg", delay: "0.1s" },
  { left: "38%", top: "8%", color: "#F59E0B", rotate: "45deg", delay: "0.3s" },
  { left: "64%", top: "14%", color: "#EF4444", rotate: "-30deg", delay: "0.15s" },
  { left: "73%", top: "24%", color: "#EC4899", rotate: "22deg", delay: "0.35s" },
  { left: "82%", top: "10%", color: "#F97316", rotate: "-18deg", delay: "0.25s" },
  { left: "90%", top: "30%", color: "#FACC15", rotate: "40deg", delay: "0.05s" },
  { left: "10%", top: "72%", color: "#10B981", rotate: "-20deg", delay: "0.3s" },
  { left: "85%", top: "68%", color: "#06B6D4", rotate: "28deg", delay: "0.2s" },
  { left: "92%", top: "82%", color: "#F59E0B", rotate: "-35deg", delay: "0.4s" },
];

export function WelcomeScreen() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDismiss = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => {
      setVisible(false);
    }, 450);
  };

  if (!mounted || !visible) return null;

  return (
    <div
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const diff = touchStartX.current - e.changedTouches[0].clientX;
          if (diff > 50) handleDismiss();
          touchStartX.current = null;
        }
      }}
      className={`fixed inset-0 w-screen h-dvh z-[100] bg-[#EEF1F7] flex items-center justify-center p-4 transition-all duration-500 ease-in-out ${
        exiting ? "-translate-x-full opacity-0" : "translate-x-0 opacity-100"
      }`}
    >
      <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/70 max-w-xl w-full px-6 py-14 sm:px-12 sm:py-16 text-center overflow-hidden">
        {/* Celebratory Confetti */}
        {CONFETTI_PIECES.map((c, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              left: c.left,
              top: c.top,
              backgroundColor: c.color,
              transform: `rotate(${c.rotate})`,
              animationDelay: c.delay,
            }}
            className="absolute w-2.5 h-1.5 rounded-xs opacity-85 animate-bounce pointer-events-none"
          />
        ))}

        {/* Party Popper */}
        <div className="text-5xl mb-5 select-none animate-pulse">🎉</div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E293B] tracking-tight">
          Welcome to HR Learning Hub!
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-500">
          Ready to explore HR courses, document builder &amp; certificates?
        </p>

        <div className="mt-8">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-8 py-2.5 rounded-lg bg-[#F97316] hover:bg-orange-600 active:scale-95 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
          >
            Let&apos;s Go
          </button>
        </div>

        <p className="mt-4 text-[11px] text-slate-400 sm:hidden">
          Swipe left or tap Let&apos;s Go to continue
        </p>
      </div>
    </div>
  );
}
