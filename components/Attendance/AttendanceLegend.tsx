"use client";

const statuses = [
  { code: "P", label: "Present", style: "bg-emerald-500/15 text-emerald-300" },
  { code: "A", label: "Absent", style: "bg-rose-500/15 text-rose-300" },
  { code: "L", label: "Late", style: "bg-amber-500/15 text-amber-300" },
  { code: "H", label: "Holiday", style: "bg-blue-500/15 text-blue-300" },
];

export default function AttendanceLegend() {
  return (
    <section
      aria-label="Attendance status legend and instructions"
      className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {statuses.map((status) => (
          <div key={status.code} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold ${status.style}`}
            >
              {status.code}
            </span>
            <span className="text-xs text-slate-300">{status.label}</span>
          </div>
        ))}
      </div>
      <p className="text-xs leading-5 text-slate-400">
        Click or press Space to cycle. Use arrows to navigate, P / A / L / H to
        set a status, and Delete to clear it.
      </p>
    </section>
  );
}
