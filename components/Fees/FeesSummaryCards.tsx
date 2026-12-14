"use client";

import {
  Wallet,
  CircleCheck,
  Clock3,
  AlertCircle,
  LucideIcon,
} from "lucide-react";

import { FeeFilterType, FeesSummary } from "./feesTypes";
import { formatCurrency } from "./feesUtils";

interface CardItem {
  title: string;
  subtitle: string;
  value: number;
  isCurrency?: boolean;
  filterValue: FeeFilterType;
  icon: LucideIcon;
  accentLine: string;
  glowBg: string;
  activeBorder: string;
  iconBg: string;
  iconRing: string;
  iconColor: string;
  barColor: string;
  badgeClass: string;
  badgeText: string;
  metaText: string;
  progress: number;
}

interface Props {
  summary: FeesSummary;
  loading?: boolean;
  monthLabel: string;
  filter: FeeFilterType;
  setFilter: (filter: FeeFilterType) => void;
}

export default function FeesSummaryCards({
  summary,
  loading = false,
  monthLabel,
  filter,
  setFilter,
}: Props) {
  const paidPct =
    summary.totalFees > 0
      ? Math.round((summary.paidFees / summary.totalFees) * 100)
      : 0;
  const pendingPct =
    summary.totalFees > 0
      ? Math.round((summary.pendingFees / summary.totalFees) * 100)
      : 0;
  const defaulterPct =
    summary.totalCount > 0
      ? Math.round((summary.defaulterCount / summary.totalCount) * 100)
      : 0;

  const cards: CardItem[] = [
    {
      title: "Total Fees",
      subtitle: monthLabel,
      value: summary.totalFees,
      isCurrency: true,
      filterValue: "all",
      icon: Wallet,
      accentLine: "via-blue-400/70",
      glowBg: "bg-blue-500/15",
      activeBorder:
        "border-blue-400/50 ring-2 ring-blue-500/25 shadow-[0_14px_36px_rgba(37,99,235,0.18)]",
      iconBg: "bg-blue-500/12",
      iconRing: "ring-blue-400/20",
      iconColor: "text-blue-400",
      barColor: "bg-gradient-to-r from-blue-500 to-cyan-400",
      badgeClass: "border-blue-500/20 bg-blue-500/10 text-blue-300",
      badgeText: `${summary.totalCount} students`,
      metaText: "Show all fee records",
      progress: summary.totalFees > 0 ? 100 : 0,
    },
    {
      title: "Paid Fees",
      subtitle: "Successfully collected",
      value: summary.paidFees,
      isCurrency: true,
      filterValue: "paid",
      icon: CircleCheck,
      accentLine: "via-emerald-400/70",
      glowBg: "bg-emerald-500/15",
      activeBorder:
        "border-emerald-400/50 ring-2 ring-emerald-500/25 shadow-[0_14px_36px_rgba(16,185,129,0.18)]",
      iconBg: "bg-emerald-500/12",
      iconRing: "ring-emerald-400/20",
      iconColor: "text-emerald-400",
      barColor: "bg-gradient-to-r from-emerald-500 to-teal-400",
      badgeClass: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
      badgeText: `${paidPct}% collected`,
      metaText: `${summary.paidCount} paid ${
        summary.paidCount === 1 ? "student" : "students"
      }`,
      progress: paidPct,
    },
    {
      title: "Pending Fees",
      subtitle: "Awaiting payment",
      value: summary.pendingFees,
      isCurrency: true,
      filterValue: "pending",
      icon: Clock3,
      accentLine: "via-amber-400/70",
      glowBg: "bg-amber-500/15",
      activeBorder:
        "border-amber-400/50 ring-2 ring-amber-500/25 shadow-[0_14px_36px_rgba(245,158,11,0.18)]",
      iconBg: "bg-amber-500/12",
      iconRing: "ring-amber-400/20",
      iconColor: "text-amber-400",
      barColor: "bg-gradient-to-r from-amber-500 to-orange-400",
      badgeClass: "border-amber-500/20 bg-amber-500/10 text-amber-300",
      badgeText: `${summary.pendingCount} pending`,
      metaText: `Click to view pending students`,
      progress: pendingPct,
    },
    {
      title: "Fee Defaulters",
      subtitle: "Past due date",
      value: summary.defaulterCount,
      isCurrency: false,
      filterValue: "defaulters",
      icon: AlertCircle,
      accentLine: "via-rose-400/70",
      glowBg: "bg-rose-500/15",
      activeBorder:
        "border-rose-400/50 ring-2 ring-rose-500/25 shadow-[0_14px_36px_rgba(244,63,94,0.18)]",
      iconBg: "bg-rose-500/12",
      iconRing: "ring-rose-400/20",
      iconColor: "text-rose-400",
      barColor: "bg-gradient-to-r from-rose-500 to-orange-400",
      badgeClass:
        summary.defaulterCount > 0
          ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
      badgeText:
        summary.defaulterCount > 0
          ? formatCurrency(summary.overdueFees)
          : "All clear",
      metaText: `Click to view defaulter students`,
      progress: defaulterPct,
    },
  ];

  const handleCardClick = (nextFilter: FeeFilterType) => {
    if (nextFilter === "all") {
      setFilter("all");
      return;
    }
    setFilter(filter === nextFilter ? "all" : nextFilter);
  };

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
            onClick={() => handleCardClick(card.filterValue)}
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
                <p className="text-2xl font-bold tabular-nums tracking-tight text-white sm:text-3xl">
                  {card.isCurrency ? (
                    <>
                      <span className="mr-1.5 text-base font-semibold text-slate-400">
                        Rs.
                      </span>
                      {Math.round(card.value).toLocaleString()}
                    </>
                  ) : (
                    card.value.toLocaleString()
                  )}
                </p>

                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${card.badgeClass}`}
                >
                  {card.badgeText}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${card.barColor}`}
                    style={{ width: `${Math.max(card.progress, 4)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{card.metaText}</span>
                  {active && (
                    <span className="font-semibold text-cyan-300">Active</span>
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
