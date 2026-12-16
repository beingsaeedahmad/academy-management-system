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
      { icon: LayoutDashboard, title: "Dashboard", href: "/dashboard" },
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
  if (href === "/dashboard") return pathname === "/dashboard";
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
        border-r border-[#244b71]
        bg-[#173b63]
        shadow-[4px_0_24px_rgba(18,43,70,0.18)]
        backdrop-blur-xl transition-all duration-300
        ${collapsed ? "w-[76px]" : "w-[76px] md:w-[264px]"}
      `}
    >
      {/* Top Brand Header */}
      <div className="border-b border-white/[0.1] px-4 py-4">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-center md:justify-between"
          } gap-2.5`}
        >
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3 group">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2c15d] text-sm font-bold tracking-wider text-[#173b63] ring-1 ring-inset ring-white/20 shadow-sm transition-transform duration-200 group-hover:scale-105">
              SA
            </div>

            {!collapsed && (
              <div className="hidden min-w-0 md:block">
                <h2 className="truncate text-xs font-bold tracking-[0.08em] text-white">
                  {academyTitle}
                </h2>
                <p className="mt-0.5 truncate text-[11px] text-[#c2d0df]">
                  Academy Management
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#c2d0df] transition hover:border-white/25 hover:bg-white/10 hover:text-white md:flex"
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
            className="mt-3.5 hidden items-center justify-center gap-2 rounded-xl border border-[#f6d27c] bg-[#f2c15d] px-3 py-2 text-xs font-semibold text-[#173b63] shadow-sm transition hover:bg-[#ffd778] md:flex"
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
              <p className="mb-2 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9eb2c8] md:block">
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
                          ? "bg-[#244c75] text-white ring-1 ring-inset ring-[#f2c15d]/55 shadow-sm"
                          : "text-[#c2d0df] hover:bg-white/10 hover:text-white"
                      }
                      ${collapsed ? "justify-center" : "justify-center md:justify-start"}
                    `}
                  >
                    {active && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-[#f2c15d]" />
                    )}

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        active
                          ? "bg-[#f2c15d]/15 text-[#f6d27c] ring-1 ring-inset ring-[#f2c15d]/25"
                          : "bg-white/5 text-[#b8c8d9] group-hover:bg-white/10 group-hover:text-white"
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
                      <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-[#f2c15d] md:block" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Settings + Profile Footer */}
      <div className="space-y-2.5 border-t border-white/[0.1] p-3">
        <Link
          href="/settings"
          title="Settings"
          className={`
            group relative flex items-center gap-3 rounded-xl px-2.5 ${itemPadding}
            text-[13px] font-medium transition-all duration-200
            ${
              isActive(pathname, "/settings")
                ? "bg-[#244c75] text-white ring-1 ring-inset ring-[#f2c15d]/55"
                : "text-[#c2d0df] hover:bg-white/10 hover:text-white"
            }
            ${collapsed ? "justify-center" : "justify-center md:justify-start"}
          `}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#b8c8d9] transition-colors group-hover:bg-white/10 group-hover:text-white">
            <Settings size={16} />
          </span>
          {!collapsed && (
            <span className="hidden truncate md:inline">Settings</span>
          )}
        </Link>

        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5 transition hover:border-white/20 hover:bg-white/10 ${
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f2c15d] text-xs font-bold text-[#173b63] shadow-sm">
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
                <span className="text-[11px] text-[#c2d0df]">Online</span>
              </div>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
}
