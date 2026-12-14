"use client";

import Link from "next/link";
import Card from "../UI/Card";

import {
  UserPlus,
  GraduationCap,
  Wallet,
  CalendarCheck2,
  FileText,
  BookOpen,
  ArrowUpRight,
  Zap,
} from "lucide-react";

const actions = [
  {
    title: "New Admission",
    description: "Register a new student",
    href: "/admissions",
    icon: UserPlus,
    iconBg: "bg-blue-500/12",
    iconRing: "ring-blue-400/20",
    iconColor: "text-blue-400",
    hoverBorder: "hover:border-blue-400/35",
    glowBg: "bg-blue-500/15",
  },
  {
    title: "Students Roster",
    description: "Manage student profiles",
    href: "/students",
    icon: GraduationCap,
    iconBg: "bg-indigo-500/12",
    iconRing: "ring-indigo-400/20",
    iconColor: "text-indigo-400",
    hoverBorder: "hover:border-indigo-400/35",
    glowBg: "bg-indigo-500/15",
  },
  {
    title: "Collect Fee",
    description: "Receive student payment",
    href: "/fees",
    icon: Wallet,
    iconBg: "bg-emerald-500/12",
    iconRing: "ring-emerald-400/20",
    iconColor: "text-emerald-400",
    hoverBorder: "hover:border-emerald-400/35",
    glowBg: "bg-emerald-500/15",
  },
  {
    title: "Attendance",
    description: "Mark today's attendance",
    href: "/attendance",
    icon: CalendarCheck2,
    iconBg: "bg-amber-500/12",
    iconRing: "ring-amber-400/20",
    iconColor: "text-amber-400",
    hoverBorder: "hover:border-amber-400/35",
    glowBg: "bg-amber-500/15",
  },
  {
    title: "Reports",
    description: "Generate academy reports",
    href: "/reports",
    icon: FileText,
    iconBg: "bg-violet-500/12",
    iconRing: "ring-violet-400/20",
    iconColor: "text-violet-400",
    hoverBorder: "hover:border-violet-400/35",
    glowBg: "bg-violet-500/15",
  },
  {
    title: "Subjects",
    description: "Share class materials",
    href: "/subjects",
    icon: BookOpen,
    iconBg: "bg-cyan-500/12",
    iconRing: "ring-cyan-400/20",
    iconColor: "text-cyan-400",
    hoverBorder: "hover:border-cyan-400/35",
    glowBg: "bg-cyan-500/15",
  },
];

export default function QuickActions() {
  return (
    <Card
      hover={false}
      title="Quick Actions"
      subtitle="Frequently used shortcuts"
      icon={<Zap size={19} />}
      action={
        <span className="rounded-xl border border-white/[0.07] bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-400">
          {actions.length} shortcuts
        </span>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className={`
                group relative flex items-center gap-3.5 overflow-hidden rounded-xl
                border border-white/[0.07]
                bg-gradient-to-b from-slate-900/80 to-slate-950/90
                p-4
                shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]
                transition-all duration-200
                hover:-translate-y-0.5
                hover:bg-slate-900/95
                hover:shadow-[0_12px_28px_rgba(2,6,23,0.5)]
                ${action.hoverBorder}
              `}
            >
              <div
                className={`pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-70 ${action.glowBg}`}
              />

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${action.iconBg} ${action.iconRing}`}
              >
                <Icon size={20} className={action.iconColor} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold tracking-tight text-white">
                  {action.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {action.description}
                </p>
              </div>

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-slate-900/70 text-slate-500 transition-all duration-200 group-hover:border-white/[0.15] group-hover:text-cyan-300">
                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
