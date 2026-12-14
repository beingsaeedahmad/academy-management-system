"use client";

import { Search, CalendarDays, School, X } from "lucide-react";
import { FeeFilterType, FeesSummary } from "./feesTypes";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  selectedClass: string;
  setSelectedClass: (value: string) => void;
  availableClasses: string[];
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number, year: number) => void;
  filter: FeeFilterType;
  setFilter: (filter: FeeFilterType) => void;
  summary: FeesSummary;
}

export default function FeesToolbar({
  search,
  setSearch,
  selectedClass,
  setSelectedClass,
  availableClasses,
  selectedMonth,
  selectedYear,
  onMonthChange,
  filter,
  setFilter,
  summary,
}: Props) {
  const currentYear = new Date().getFullYear();

  const tabs: {
    id: FeeFilterType;
    label: string;
    count: number;
    activeClass: string;
  }[] = [
    {
      id: "all",
      label: "All Students",
      count: summary.totalCount,
      activeClass: "border-blue-500/40 bg-blue-500/15 text-blue-300",
    },
    {
      id: "paid",
      label: "Paid",
      count: summary.paidCount,
      activeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    },
    {
      id: "pending",
      label: "Pending",
      count: summary.pendingCount,
      activeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    },
    {
      id: "defaulters",
      label: "Defaulters",
      count: summary.defaulterCount,
      activeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    },
  ];

  const handleResetToCurrentMonth = () => {
    const now = new Date();
    onMonthChange(now.getMonth() + 1, now.getFullYear());
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/80 to-slate-950/90 p-4 sm:p-5 shadow-[0_10px_30px_rgba(2,6,23,0.4),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-md">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search & Class */}
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, roll no, or admission no..."
              className="h-10 w-full rounded-xl border border-white/[0.08] bg-slate-950/80 pl-10 pr-9 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-white"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="relative sm:w-48">
            <School
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-white/[0.08] bg-slate-950/80 pl-9 pr-4 text-sm text-white outline-none transition focus:border-blue-500/60"
            >
              <option value="All">All Classes</option>
              {availableClasses.map((cls) => (
                <option key={cls} value={cls}>
                  Class {cls}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Month & Year Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-950/80 px-3 py-1.5">
            <CalendarDays size={15} className="text-cyan-400" />
            <select
              value={selectedMonth}
              onChange={(e) =>
                onMonthChange(Number(e.target.value), selectedYear)
              }
              className="bg-transparent text-sm font-medium text-white outline-none"
            >
              {Array.from({ length: 12 }, (_, index) => {
                const monthNum = index + 1;
                return (
                  <option
                    key={monthNum}
                    value={monthNum}
                    className="bg-slate-900 text-white"
                  >
                    {new Date(selectedYear, index).toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                );
              })}
            </select>

            <span className="text-slate-700">/</span>

            <select
              value={selectedYear}
              onChange={(e) =>
                onMonthChange(selectedMonth, Number(e.target.value))
              }
              className="bg-transparent text-sm font-medium text-white outline-none"
            >
              {Array.from({ length: 5 }, (_, index) => {
                const yearVal = currentYear - 2 + index;
                return (
                  <option
                    key={yearVal}
                    value={yearVal}
                    className="bg-slate-900 text-white"
                  >
                    {yearVal}
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetToCurrentMonth}
            className="h-10 rounded-xl border border-white/[0.08] bg-slate-900/80 px-3.5 text-xs font-medium text-slate-300 transition hover:border-white/[0.16] hover:text-white"
          >
            Current Month
          </button>
        </div>
      </div>

      {/* Paid / Pending / Defaulters Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? tab.activeClass
                    : "border-white/[0.06] bg-slate-900/50 text-slate-400 hover:border-white/[0.14] hover:text-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? "bg-black/25 text-white" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          Only students admitted on or before{" "}
          <span className="font-medium text-slate-300">
            {new Date(selectedYear, selectedMonth - 1).toLocaleString("default", {
              month: "short",
              year: "numeric",
            })}
          </span>{" "}
          are shown
        </p>
      </div>
    </div>
  );
}
