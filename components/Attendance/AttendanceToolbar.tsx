"use client";

import AttendanceMonthDropdown from "./AttendanceMonthDropdown";
import { CalendarCheck2, ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  month: number;
  year: number;
  onMonthChange: (
    month: number,
    year: number
  ) => void;
}

export default function AttendanceToolbar({
  month,
  year,
  onMonthChange,
}: Props) {
  function moveMonth(offset: number) {
    const date = new Date(year, month - 1 + offset, 1);
    onMonthChange(date.getMonth() + 1, date.getFullYear());
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <p className="text-sm font-medium text-slate-400">
          Attendance month
        </p>
        <AttendanceMonthDropdown
          month={month}
          year={year}
          onChange={onMonthChange}
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => moveMonth(-1)}
          aria-label="Previous month"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950/60 text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => moveMonth(1)}
          aria-label="Next month"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950/60 text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            const today = new Date();

            onMonthChange(
              today.getMonth() + 1,
              today.getFullYear()
            );
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <CalendarCheck2 className="h-4 w-4" />
          Today
        </button>
      </div>
    </div>
  );
}