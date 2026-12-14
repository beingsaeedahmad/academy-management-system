"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  LucideIcon,
  ArrowUpRight,
} from "lucide-react";

import { getStudentStats } from "@/actions/studentActions";
import { Student } from "@/types";
import {
  isActiveStudent,
  isFeeDefaulter,
  isNewAdmission,
  StudentFilterType,
} from "./studentFilters";

interface StudentStats {
  totalStudents: number;
  activeStudents: number;
  newAdmissions: number;
  feeDefaulters: number;
}

interface CardItem {
  title: string;
  value: number;
  subtitle: string;
  meta: string;
  badge: string;
  progress: number;
  icon: LucideIcon;
  filterValue: StudentFilterType;
  iconColor: string;
  iconBg: string;
  iconRing: string;
  accentLine: string;
  glowBg: string;
  barColor: string;
  badgeClass: string;
  activeBorder: string;
}

interface Props {
  students?: Student[];
  loading?: boolean;
  filter: StudentFilterType;
  setFilter: React.Dispatch<React.SetStateAction<StudentFilterType>>;
}

export default function StudentCard({
  students,
  loading = false,
  filter,
  setFilter,
}: Props) {
  const [fallbackStats, setFallbackStats] = useState<StudentStats>({
    totalStudents: 0,
    activeStudents: 0,
    newAdmissions: 0,
    feeDefaulters: 0,
  });

  useEffect(() => {
    if (students !== undefined) return;
    let active = true;

    getStudentStats()
      .then((data) => {
        if (active) setFallbackStats(data);
      })
      .catch((error) => {
        console.error("LOAD STUDENT STATS ERROR:", error);
      });

    return () => {
      active = false;
    };
  }, [students]);

  const stats: StudentStats = useMemo(() => {
    if (!students) return fallbackStats;

    return {
      totalStudents: students.length,
      activeStudents: students.filter(isActiveStudent).length,
      newAdmissions: students.filter(isNewAdmission).length,
      feeDefaulters: students.filter(isFeeDefaulter).length,
    };
  }, [students, fallbackStats]);

  const activePct =
    stats.totalStudents > 0
      ? Math.round((stats.activeStudents / stats.totalStudents) * 100)
      : 0;
  const newPct =
    stats.totalStudents > 0
      ? Math.round((stats.newAdmissions / stats.totalStudents) * 100)
      : 0;
  const defaulterPct =
    stats.totalStudents > 0
      ? Math.round((stats.feeDefaulters / stats.totalStudents) * 100)
      : 0;

  const cards: CardItem[] = [
    {
      title: "Total Students",
      value: stats.totalStudents,
      subtitle: "Registered academy roster",
      meta: "Show all enrolled students",
      badge: `${stats.totalStudents} total`,
      progress: stats.totalStudents > 0 ? 100 : 0,
      icon: Users,
      filterValue: "all",
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/12",
      iconRing: "ring-blue-400/20",
      accentLine: "via-blue-400/70",
      glowBg: "bg-blue-500/15",
      barColor: "bg-gradient-to-r from-blue-500 to-cyan-400",
      badgeClass: "border-blue-500/20 bg-blue-500/10 text-blue-300",
      activeBorder:
        "border-blue-400/50 ring-2 ring-blue-500/25 shadow-[0_14px_36px_rgba(37,99,235,0.18)]",
    },
    {
      title: "Active Students",
      value: stats.activeStudents,
      subtitle: "Currently active status",
      meta: "Click to filter active students",
      badge: `${activePct}% active`,
      progress: activePct,
      icon: UserCheck,
      filterValue: "active",
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/12",
      iconRing: "ring-emerald-400/20",
      accentLine: "via-emerald-400/70",
      glowBg: "bg-emerald-500/15",
      barColor: "bg-gradient-to-r from-emerald-500 to-teal-400",
      badgeClass: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
      activeBorder:
        "border-emerald-400/50 ring-2 ring-emerald-500/25 shadow-[0_14px_36px_rgba(16,185,129,0.18)]",
    },
    {
      title: "New Admissions",
      value: stats.newAdmissions,
      subtitle: "Admitted this month",
      meta: "Click to view new admissions",
      badge: `${newPct}% of roster`,
      progress: newPct,
      icon: UserPlus,
      filterValue: "new",
      iconColor: "text-violet-400",
      iconBg: "bg-violet-500/12",
      iconRing: "ring-violet-400/20",
      accentLine: "via-violet-400/70",
      glowBg: "bg-violet-500/15",
      barColor: "bg-gradient-to-r from-violet-500 to-purple-400",
      badgeClass: "border-violet-500/20 bg-violet-500/10 text-violet-300",
      activeBorder:
        "border-violet-400/50 ring-2 ring-violet-500/25 shadow-[0_14px_36px_rgba(139,92,246,0.18)]",
    },
    {
      title: "Fee Defaulters",
      value: stats.feeDefaulters,
      subtitle: "Overdue fee balance",
      meta: "Click to view defaulter students",
      badge:
        stats.feeDefaulters > 0
          ? `${defaulterPct}% overdue`
          : "All clear",
      progress: defaulterPct,
      icon: Wallet,
      filterValue: "defaulters",
      iconColor: "text-amber-400",
      iconBg: "bg-amber-500/12",
      iconRing: "ring-amber-400/20",
      accentLine: "via-amber-400/70",
      glowBg: "bg-amber-500/15",
      barColor: "bg-gradient-to-r from-amber-500 to-rose-500",
      badgeClass:
        stats.feeDefaulters > 0
          ? "border-rose-500/25 bg-rose-500/10 text-rose-300"
          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
      activeBorder:
        "border-amber-400/50 ring-2 ring-amber-500/25 shadow-[0_14px_36px_rgba(245,158,11,0.18)]",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-44 animate-pulse rounded-2xl border border-white/[0.08] bg-slate-900/60 p-6"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const active = filter === card.filterValue;

        return (
          <button
            key={card.title}
            type="button"
            onClick={() =>
              setFilter(
                card.filterValue === "all"
                  ? "all"
                  : active
                  ? "all"
                  : card.filterValue
              )
            }
            className={`
              group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 sm:p-6 text-left
              bg-gradient-to-b from-slate-900/85 via-slate-900/65 to-slate-950/95
              shadow-[0_10px_30px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]
              backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5
              ${
                active
                  ? card.activeBorder
                  : "border-white/[0.08] hover:border-white/[0.16]"
              }
            `}
          >
            <div
              className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent ${card.accentLine} to-transparent opacity-80`}
            />
            <div
              className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl transition-opacity duration-300 ${
                active ? "opacity-75" : "opacity-25 group-hover:opacity-65"
              } ${card.glowBg}`}
            />

            <div className="w-full">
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
                  {card.value.toLocaleString()}
                </p>

                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${card.badgeClass}`}
                >
                  {card.badge}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${card.barColor}`}
                    style={{ width: `${Math.max(card.progress, 4)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                  <span className="text-slate-400">{card.meta}</span>
                  {active ? (
                    <span className="font-semibold text-cyan-300">Active</span>
                  ) : (
                    <ArrowUpRight
                      size={14}
                      className="text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                    />
                  )}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
