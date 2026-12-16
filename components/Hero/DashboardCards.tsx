"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getDashboardStats } from "@/actions/dashboardActions";

import {
  GraduationCap,
  CalendarCheck2,
  Wallet,
  UserPlus,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  FileText,
  Settings,
  TrendingUp,
  School,
  AlertCircle,
  Users,
} from "lucide-react";

type Stats = Awaited<ReturnType<typeof getDashboardStats>>;

type KpiCard = {
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  icon: React.ElementType;
  hoverBorder: string;
  iconBg: string;
  iconRing: string;
  iconColor: string;
  barColor: string;
  badgeClass: string;
  isCurrency?: boolean;
  getRawValue: (stats: Stats) => string;
  getMeta: (stats: Stats) => string;
  getBadge: (stats: Stats) => string;
  getProgress: (stats: Stats) => number;
};

const kpiCards: KpiCard[] = [
  {
    title: "Students",
    subtitle: "Active academy roster",
    cta: "View students",
    href: "/students",
    icon: GraduationCap,
    hoverBorder: "hover:border-blue-400/30",
    iconBg: "bg-blue-500/12",
    iconRing: "ring-blue-400/20",
    iconColor: "text-blue-400",
    barColor: "bg-gradient-to-r from-blue-500 to-cyan-400",
    badgeClass: "border-blue-500/20 bg-blue-500/10 text-blue-300",
    getRawValue: (stats) => stats.totalStudents.toLocaleString(),
    getMeta: (stats) => `${stats.totalClasses} classes enrolled`,
    getBadge: (stats) => `${stats.totalClasses} classes`,
    getProgress: (stats) => (stats.totalStudents > 0 ? 100 : 0),
  },
  {
    title: "Attendance",
    subtitle: "Marked present today",
    cta: "Mark attendance",
    href: "/attendance",
    icon: CalendarCheck2,
    hoverBorder: "hover:border-emerald-400/30",
    iconBg: "bg-emerald-500/12",
    iconRing: "ring-emerald-400/20",
    iconColor: "text-emerald-400",
    barColor: "bg-gradient-to-r from-emerald-500 to-teal-400",
    badgeClass: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    getRawValue: (stats) => stats.presentStudents.toLocaleString(),
    getMeta: (stats) =>
      `${stats.attendanceRate}% rate · ${stats.absentStudents} absent`,
    getBadge: (stats) => `${stats.attendanceRate}% rate`,
    getProgress: (stats) => Math.min(100, Math.max(0, stats.attendanceRate)),
  },
  {
    title: "Fees Collected",
    subtitle: "Collected this month",
    cta: "Manage fees",
    href: "/fees",
    icon: Wallet,
    hoverBorder: "hover:border-cyan-400/30",
    iconBg: "bg-cyan-500/12",
    iconRing: "ring-cyan-400/20",
    iconColor: "text-cyan-400",
    barColor: "bg-gradient-to-r from-cyan-500 to-sky-400",
    badgeClass: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
    isCurrency: true,
    getRawValue: (stats) => stats.collectedFee.toLocaleString(),
    getMeta: (stats) => `Rs. ${stats.pendingFees.toLocaleString()} pending`,
    getBadge: (stats) => {
      const total = stats.collectedFee + stats.pendingFees;
      const pct = total > 0 ? Math.round((stats.collectedFee / total) * 100) : 0;
      return `${pct}% collected`;
    },
    getProgress: (stats) => {
      const total = stats.collectedFee + stats.pendingFees;
      return total > 0 ? Math.round((stats.collectedFee / total) * 100) : 0;
    },
  },
  {
    title: "Pending Dues",
    subtitle: "Outstanding this month",
    cta: "Review dues",
    href: "/fees",
    icon: AlertCircle,
    hoverBorder: "hover:border-amber-400/30",
    iconBg: "bg-amber-500/12",
    iconRing: "ring-amber-400/20",
    iconColor: "text-amber-400",
    barColor: "bg-gradient-to-r from-amber-500 to-orange-400",
    badgeClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    isCurrency: true,
    getRawValue: (stats) => stats.pendingFees.toLocaleString(),
    getMeta: (stats) => `Rs. ${stats.overdueFees.toLocaleString()} overdue`,
    getBadge: (stats) =>
      stats.overdueFees > 0 ? "Overdue alert" : "No overdue",
    getProgress: (stats) => {
      const total = stats.collectedFee + stats.pendingFees;
      return total > 0 ? Math.round((stats.pendingFees / total) * 100) : 0;
    },
  },
];

const modules = [
  {
    title: "Students",
    description: "Student records and profiles",
    href: "/students",
    icon: GraduationCap,
    color: "text-blue-400",
    bg: "bg-blue-500/12",
    ring: "ring-blue-400/20",
    hoverBorder: "hover:border-blue-400/30",
  },
  {
    title: "Attendance",
    description: "Daily attendance register",
    href: "/attendance",
    icon: CalendarCheck2,
    color: "text-emerald-400",
    bg: "bg-emerald-500/12",
    ring: "ring-emerald-400/20",
    hoverBorder: "hover:border-emerald-400/30",
  },
  {
    title: "Fees",
    description: "Collections and pending dues",
    href: "/fees",
    icon: Wallet,
    color: "text-cyan-400",
    bg: "bg-cyan-500/12",
    ring: "ring-cyan-400/20",
    hoverBorder: "hover:border-cyan-400/30",
  },
  {
    title: "Teachers",
    description: "Teacher directory and records",
    href: "/teachers",
    icon: Users,
    color: "text-indigo-400",
    bg: "bg-indigo-500/12",
    ring: "ring-indigo-400/20",
    hoverBorder: "hover:border-indigo-400/30",
  },
  {
    title: "Reports",
    description: "View and export academy reports",
    href: "/reports",
    icon: FileText,
    color: "text-rose-400",
    bg: "bg-rose-500/12",
    ring: "ring-rose-400/20",
    hoverBorder: "hover:border-rose-400/30",
  },
  {
    title: "Admissions",
    description: "Register new students",
    href: "/admissions",
    icon: UserPlus,
    color: "text-violet-400",
    bg: "bg-violet-500/12",
    ring: "ring-violet-400/20",
    hoverBorder: "hover:border-violet-400/30",
  },
  {
    title: "Classes",
    description: "Manage academic groups",
    href: "/classes",
    icon: School,
    color: "text-sky-400",
    bg: "bg-sky-500/12",
    ring: "ring-sky-400/20",
    hoverBorder: "hover:border-sky-400/30",
  },
  {
    title: "Subjects",
    description: "Curriculum and notes",
    href: "/subjects",
    icon: BookOpen,
    color: "text-blue-400",
    bg: "bg-blue-500/12",
    ring: "ring-blue-400/20",
    hoverBorder: "hover:border-blue-400/30",
  },
  {
    title: "Results",
    description: "Exam performance",
    href: "/results",
    icon: BarChart3,
    color: "text-fuchsia-400",
    bg: "bg-fuchsia-500/12",
    ring: "ring-fuchsia-400/20",
    hoverBorder: "hover:border-fuchsia-400/30",
  },
  {
    title: "Analytics",
    description: "Academy insights",
    href: "/analytics",
    icon: TrendingUp,
    color: "text-amber-400",
    bg: "bg-amber-500/12",
    ring: "ring-amber-400/20",
    hoverBorder: "hover:border-amber-400/30",
  },
  {
    title: "Settings",
    description: "System configuration",
    href: "/settings",
    icon: Settings,
    color: "text-slate-300",
    bg: "bg-slate-500/12",
    ring: "ring-slate-400/20",
    hoverBorder: "hover:border-slate-500/40",
  },
];

function StatCardSkeleton() {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
          <div className="h-3 w-32 animate-pulse rounded bg-slate-800/70" />
        </div>
        <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-800" />
      </div>
      <div className="mt-5 h-9 w-36 animate-pulse rounded bg-slate-800" />
      <div className="mt-4 h-1.5 w-full animate-pulse rounded-full bg-slate-800" />
      <div className="mt-4 flex justify-between border-t border-white/[0.06] pt-3.5">
        <div className="h-3 w-24 animate-pulse rounded bg-slate-800" />
        <div className="h-3 w-16 animate-pulse rounded bg-slate-800" />
      </div>
    </article>
  );
}

export default function DashboardCards() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        const data = await getDashboardStats();
        if (mounted) setStats(data);
      } catch (error) {
        console.error("Failed to load dashboard stats:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Academy Overview
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {greeting},{" "}
            <span className="bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text font-extrabold text-transparent">
              Sir Saeed
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Saeed Educational Academy — here&apos;s your academy at a glance.
          </p>
        </div>

        {loading ? (
          <div className="h-[66px] w-full animate-pulse rounded-2xl border border-white/[0.08] bg-slate-900/50 lg:w-80" />
        ) : stats ? (
          <div className="grid grid-cols-2 divide-x divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/80 to-slate-950/90 shadow-[0_8px_24px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] sm:grid-cols-3">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-inset ring-sky-400/20">
                <School size={15} className="text-sky-400" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Classes
                </p>
                <p className="text-base font-bold tabular-nums text-white">
                  {stats.totalClasses}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-inset ring-blue-400/20">
                <BookOpen size={15} className="text-blue-400" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Subjects
                </p>
                <p className="text-base font-bold tabular-nums text-white">
                  {stats.totalSubjects}
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-3 px-4 py-3.5 sm:flex">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 ring-1 ring-inset ring-emerald-400/20">
                <CalendarCheck2 size={15} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Attendance
                </p>
                <p className="text-base font-bold tabular-nums text-white">
                  {stats.attendanceRate}%
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))
        ) : stats ? (
          kpiCards.map((card) => {
            const Icon = card.icon;
            const progress = card.getProgress(stats);

            return (
              <Link key={card.title} href={card.href} className="group block">
                <article
                  className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/85 via-slate-900/65 to-slate-950/95 p-5 sm:p-6 shadow-[0_10px_30px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] ${card.hoverBorder}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold tracking-tight text-slate-200">
                          {card.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {card.subtitle}
                        </p>
                      </div>

                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${card.iconBg} ${card.iconRing}`}
                      >
                        <Icon size={20} className={card.iconColor} />
                      </div>
                    </div>

                    <div className="mt-5 flex items-baseline justify-between gap-2">
                      <p className="text-3xl font-bold tabular-nums tracking-tight text-white">
                        {card.isCurrency && (
                          <span className="mr-1.5 text-base font-semibold text-slate-400">
                            Rs.
                          </span>
                        )}
                        {card.getRawValue(stats)}
                      </p>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${card.badgeClass}`}
                      >
                        {card.getBadge(stats)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${card.barColor}`}
                          style={{ width: `${Math.max(progress, 4)}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-400">
                        {card.getMeta(stats)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs font-medium text-slate-400 transition-colors group-hover:text-white">
                    <span>{card.cta}</span>
                    <ArrowUpRight
                      size={14}
                      className="text-slate-500 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                    />
                  </div>
                </article>
              </Link>
            );
          })
        ) : (
          <div className="col-span-full rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-sm text-red-400">
            Unable to load dashboard statistics. Please try again.
          </div>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {modules.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              href={item.href}
              className={`group relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-slate-900/75 to-slate-950/90 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-900/95 hover:shadow-[0_12px_26px_rgba(2,6,23,0.5)] ${item.hoverBorder}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${item.bg} ${item.ring}`}
                >
                  <Icon size={17} className={item.color} />
                </div>

                <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.06] bg-slate-900/70 text-slate-500 transition-all duration-200 group-hover:border-white/[0.14] group-hover:text-cyan-300">
                  <ArrowUpRight
                    size={12}
                    className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-tight text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
