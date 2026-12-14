"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardPenLine,
  GraduationCap,
  CalendarCheck2,
  Wallet,
  BarChart3,
  FileText,
  Users,
  School,
  BookCopy,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
  Plus,
} from "lucide-react";

type Density = "compact" | "comfortable" | "spacious";

interface NavItem {
  icon: React.ElementType;
  title: string;
  href: string;
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const menu: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { icon: LayoutDashboard, title: "Dashboard", href: "/" },
      { icon: ClipboardPenLine, title: "Admissions", href: "/admissions" },
      { icon: GraduationCap, title: "Students", href: "/students" },
    ],
  },
  {
    title: "Academics",
    items: [
      { icon: CalendarCheck2, title: "Attendance", href: "/attendance" },
      { icon: BarChart3, title: "Results", href: "/results" },
      { icon: School, title: "Classes", href: "/classes" },
      { icon: BookCopy, title: "Subjects", href: "/subjects" },
      { icon: Users, title: "Teachers", href: "/teachers" },
    ],
  },
  {
    title: "Finance & Insights",
    items: [
      { icon: Wallet, title: "Fees", href: "/fees" },
      { icon: FileText, title: "Reports", href: "/reports" },
      { icon: TrendingUp, title: "Analytics", href: "/analytics" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "/dashboard";
  return pathname.startsWith(href);
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [academyTitle, setAcademyTitle] = useState("SAEED ACADEMY");
  const [adminName, setAdminName] = useState("Administrator");
  const [adminInitials, setAdminInitials] = useState("SA");
  const [adminAvatar, setAdminAvatar] = useState("");
  const [density, setDensity] = useState<Density>("comfortable");
  const pathname = usePathname();

  useEffect(() => {
    const syncFromSettings = () => {
      try {
        const raw = localStorage.getItem("academy-settings");
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          academy?: { name?: string };
          account?: {
            firstName?: string;
            lastName?: string;
            avatar?: string;
          };
          appearance?: { sidebarDensity?: Density };
        };

        if (parsed.academy?.name?.trim()) {
          setAcademyTitle(parsed.academy.name.trim().toUpperCase());
        }

        const first = parsed.account?.firstName?.trim() ?? "";
        const last = parsed.account?.lastName?.trim() ?? "";
        const full = `${first} ${last}`.trim();
        if (full) {
          setAdminName(full);
          const initials = `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
          if (initials) setAdminInitials(initials);
        }

        setAdminAvatar(parsed.account?.avatar ?? "");

        if (parsed.appearance?.sidebarDensity) {
          setDensity(parsed.appearance.sidebarDensity);
        }
      } catch {
        // Ignore malformed localStorage
      }
    };

    Promise.resolve().then(syncFromSettings);
    window.addEventListener("academy-settings-updated", syncFromSettings);
    return () => {
      window.removeEventListener("academy-settings-updated", syncFromSettings);
    };
  }, []);

  const itemPadding =
    density === "compact"
      ? "py-1.5"
      : density === "spacious"
      ? "py-3"
      : "py-2";

  return (
    <aside
      className={`
        sticky top-0 flex h-screen shrink-0 flex-col
        border-r border-white/[0.07]
        bg-gradient-to-b from-[#050d21]/95 via-[#020817]/95 to-[#010510]/95
        shadow-[4px_0_32px_rgba(2,6,23,0.55)]
        backdrop-blur-xl transition-all duration-300
        ${collapsed ? "w-[76px]" : "w-[76px] md:w-[264px]"}
      `}
    >
      {/* Top Brand Header */}
      <div className="border-b border-white/[0.06] px-4 py-4">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-center md:justify-between"
          } gap-2.5`}
        >
          <Link href="/" className="flex min-w-0 items-center gap-3 group">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/25 to-cyan-500/20 text-sm font-bold tracking-wider text-cyan-300 ring-1 ring-inset ring-cyan-400/25 shadow-[0_0_20px_rgba(6,182,212,0.16)] transition-transform duration-200 group-hover:scale-105">
              SA
            </div>

            {!collapsed && (
              <div className="hidden min-w-0 md:block">
                <h2 className="truncate text-xs font-bold tracking-[0.08em] text-white">
                  {academyTitle}
                </h2>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  Command Center
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-slate-900/70 text-slate-400 transition hover:border-white/[0.16] hover:bg-slate-800 hover:text-white md:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={15} />
            ) : (
              <PanelLeftClose size={15} />
            )}
          </button>
        </div>

        {/* Quick Action CTA */}
        {!collapsed && (
          <Link
            href="/admissions"
            className="mt-3.5 hidden items-center justify-center gap-2 rounded-xl border border-blue-400/25 bg-gradient-to-r from-blue-600/90 to-cyan-500/90 px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(37,99,235,0.25)] transition hover:from-blue-500 hover:to-cyan-400 md:flex"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>New Admission</span>
          </Link>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {menu.map((section) => (
          <div key={section.title} className="mb-5">
            {!collapsed && (
              <p className="mb-2 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 md:block">
                {section.title}
              </p>
            )}

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    title={item.title}
                    className={`
                      group relative flex items-center gap-3 rounded-xl px-2.5 ${itemPadding}
                      text-[13px] font-medium transition-all duration-200
                      ${
                        active
                          ? "bg-gradient-to-r from-blue-500/18 via-cyan-500/10 to-transparent text-white ring-1 ring-inset ring-blue-400/25 shadow-[0_6px_18px_rgba(2,6,23,0.4)]"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                      }
                      ${collapsed ? "justify-center" : "justify-center md:justify-start"}
                    `}
                  >
                    {active && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)]" />
                    )}

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/20"
                          : "bg-slate-900/60 text-slate-400 group-hover:bg-slate-800/80 group-hover:text-slate-200"
                      }`}
                    >
                      <Icon size={16} />
                    </span>

                    {!collapsed && (
                      <span className="hidden truncate md:inline">
                        {item.title}
                      </span>
                    )}

                    {active && !collapsed && (
                      <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)] md:block" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Settings + Profile Footer */}
      <div className="space-y-2.5 border-t border-white/[0.06] p-3">
        <Link
          href="/settings"
          title="Settings"
          className={`
            group relative flex items-center gap-3 rounded-xl px-2.5 ${itemPadding}
            text-[13px] font-medium transition-all duration-200
            ${
              isActive(pathname, "/settings")
                ? "bg-gradient-to-r from-blue-500/18 to-cyan-500/10 text-white ring-1 ring-inset ring-blue-400/25"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }
            ${collapsed ? "justify-center" : "justify-center md:justify-start"}
          `}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/60 text-slate-400 transition-colors group-hover:bg-slate-800/80 group-hover:text-slate-200">
            <Settings size={16} />
          </span>
          {!collapsed && (
            <span className="hidden truncate md:inline">Settings</span>
          )}
        </Link>

        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-xl border border-white/[0.07] bg-slate-900/55 p-2.5 transition hover:border-white/[0.15] hover:bg-slate-900/85 ${
            collapsed ? "justify-center" : "justify-center md:justify-start"
          }`}
        >
          {adminAvatar ? (
            <img
              src={adminAvatar}
              alt={adminName}
              className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-xs font-bold text-white shadow-[0_0_14px_rgba(37,99,235,0.25)]">
              {adminInitials}
            </div>
          )}

          {!collapsed && (
            <div className="hidden min-w-0 flex-1 md:block">
              <p className="truncate text-xs font-semibold text-white">
                {adminName}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.85)]" />
                <span className="text-[11px] text-slate-400">Online</span>
              </div>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
}
