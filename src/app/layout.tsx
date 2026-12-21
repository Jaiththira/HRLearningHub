import type { Metadata } from "next";
import "./globals.css";
import { HRProvider } from "@/context/HRContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "HR Learning Hub | Modern HR Training & Practice Platform",
  description:
    "Practice recruitment, employee management, HR document creation, and compliance skills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F5F7FB] text-[#172033]">
        <HRProvider>
          <AppShell>{children}</AppShell>
        </HRProvider>
      </body>
    </html>
  );
}
