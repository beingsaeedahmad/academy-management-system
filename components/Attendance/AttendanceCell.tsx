"use client";

import { AttendanceStatus } from "./attendanceTypes";

interface AttendanceCellProps {
  status: AttendanceStatus;
  isSelected: boolean;
  isToday: boolean;
  isSunday: boolean;
  studentName: string;
  date: string;
  onClick: () => void;
  onChange: (status: AttendanceStatus) => void;
}

const STATUS_ORDER: AttendanceStatus[] = ["", "P", "A", "L", "H"];
const STATUS_LABELS: Record<AttendanceStatus, string> = {
  "": "Unmarked",
  P: "Present",
  A: "Absent",
  L: "Late",
  H: "Holiday",
};
const STATUS_STYLES: Record<AttendanceStatus, string> = {
  "": "text-slate-500",
  P: "bg-emerald-500/15 text-emerald-300",
  A: "bg-rose-500/15 text-rose-300",
  L: "bg-amber-500/15 text-amber-300",
  H: "bg-blue-500/15 text-blue-300",
};

export default function AttendanceCell({
  status,
  isSelected,
  isToday,
  isSunday,
  studentName,
  date,
  onClick,
  onChange,
}: AttendanceCellProps) {
  function nextStatus(): AttendanceStatus {
    const current = STATUS_ORDER.indexOf(status);
    return STATUS_ORDER[(current + 1) % STATUS_ORDER.length];
  }

  function handleClick() {
    onClick();
    if (!isSunday) onChange(nextStatus());
  }

  return (
    <td
      className={`border border-slate-800 p-0 ${
        isSunday ? "bg-slate-900/70" : "bg-slate-950/30"
      }`}
    >
      <button
        type="button"
        data-selected={isSelected ? "true" : "false"}
        tabIndex={isSelected ? 0 : -1}
        aria-label={`${studentName}, ${date}: ${STATUS_LABELS[status]}${
          isSunday ? ", Sunday" : ", click to change status"
        }`}
        aria-disabled={isSunday}
        aria-keyshortcuts="P A L H Space"
        title={`${STATUS_LABELS[status]}${isSunday ? " · Sunday" : " · Click to change"}`}
        onClick={handleClick}
        className={`flex h-9 w-full items-center justify-center rounded-md text-xs font-semibold transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 ${
          isSunday
            ? "cursor-not-allowed text-slate-600"
            : "cursor-pointer hover:bg-white/[0.06]"
        } ${isToday ? "ring-1 ring-inset ring-blue-500/70" : ""} ${
          isSelected ? "relative z-10 ring-2 ring-inset ring-cyan-400" : ""
        } ${STATUS_STYLES[status]}`}
      >
        {status || <span aria-hidden="true">—</span>}
      </button>
    </td>
  );
}
