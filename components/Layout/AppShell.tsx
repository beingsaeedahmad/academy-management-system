"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Hero/Navbar";
import Sidebar from "@/components/Hero/Sidebar";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAttendancePage = pathname?.startsWith("/attendance") ?? false;
  const isSettingsPage = pathname?.startsWith("/settings") ?? false;
  const hideSidebar = isAttendancePage || isSettingsPage;

  return (
    <div className="app-shell relative min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.10)_0%,_transparent_48%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.035)_1px,transparent_1px)] bg-[size:56px_56px]" />

      <div className="relative flex min-h-screen">
        {!hideSidebar && <Sidebar />}

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <Navbar showBackToDashboard={hideSidebar} />
          <main className="app-main flex-1 overflow-y-auto scrollbar-hide">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
