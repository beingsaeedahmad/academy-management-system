"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, LoaderCircle, Search } from "lucide-react";

import { getStudents } from "@/actions/studentActions";
import { Student } from "@/types";

import AttendanceRow from "./AttendanceRow";
import useAttendanceGrid from "./useAttendanceGrid";
import useKeyboardNavigation from "./useKeyboardNavigation";

interface Props {
  month: number;
  year: number;
  selectedStudentId?: string | null;
}

export default function AttendanceRegister({
  month,
  year,
  selectedStudentId,
}: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentRetry, setStudentRetry] = useState(0);
  const [loadedStudentRequest, setLoadedStudentRequest] = useState<
    string | null
  >(null);
  const studentRequestKey = `${selectedStudentId ?? ""}:${studentRetry}`;
  const studentsLoading = loadedStudentRequest !== studentRequestKey;

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      ),
    [students]
  );
  const visibleStudents = useMemo(() => {
    const query = studentSearch.trim().toLocaleLowerCase();
    if (!query) return sortedStudents;

    return sortedStudents.filter((student) =>
      [student.name, student.rollNumber, student.className]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(query))
    );
  }, [sortedStudents, studentSearch]);

  const {
    dates,
    grid,
    selectedCell,
    moveSelection,
    resetSelectionRow,
    setAttendance,
    changeMonth,
    attendanceLoading,
    attendanceError,
    saveState,
    saveError,
    reloadAttendance,
  } = useAttendanceGrid(sortedStudents);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastFocusScrollAtRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadStudents() {
      try {
        const data = await getStudents();
        if (!active) return;
        const filtered = selectedStudentId
          ? data.filter((student) => student.id === selectedStudentId)
          : data;
        setStudents(filtered);
        setStudentsError(null);
        resetSelectionRow();
      } catch (error) {
        console.error("LOAD STUDENTS ERROR:", error);
        if (active) {
          setStudentsError("Student records could not be loaded.");
        }
      } finally {
        if (active) setLoadedStudentRequest(studentRequestKey);
      }
    }

    void loadStudents();

    return () => {
      active = false;
    };
  }, [
    selectedStudentId,
    studentRetry,
    studentRequestKey,
    resetSelectionRow,
  ]);

  useEffect(() => {
    changeMonth(month, year);
  }, [month, year, changeMonth]);

  useKeyboardNavigation({
    dates,
    selectedCell,
    totalRows: visibleStudents.length,
    moveSelection,
    setAttendance,
    studentIds: visibleStudents.map((student) => student.id),
    grid,
    disabled: attendanceLoading || studentsLoading || Boolean(attendanceError),
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cell = container.querySelector<HTMLButtonElement>(
      "[data-selected='true']"
    );
    if (!cell) return;
    if (document.activeElement instanceof HTMLInputElement) return;

    cell.focus({ preventScroll: true });

    const now = performance.now();
    const behavior: ScrollBehavior =
      now - lastFocusScrollAtRef.current < 120 ? "auto" : "smooth";
    lastFocusScrollAtRef.current = now;

    const main = container.closest("main");
    const mainCanScroll = Boolean(
      main && main.scrollHeight > main.clientHeight + 1
    );
    const mainRect = main?.getBoundingClientRect();
    const headerBottom = mainCanScroll
      ? 0
      : (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0);
    const viewportTop = mainCanScroll
      ? (mainRect?.top ?? 0)
      : Math.max(0, headerBottom);
    const viewportBottom = mainCanScroll
      ? (mainRect?.bottom ?? window.innerHeight)
      : window.innerHeight;
    const availableHeight = viewportBottom - viewportTop;
    const verticalInset = Math.min(120, Math.max(56, availableHeight * 0.16));
    const topEdge = viewportTop + verticalInset;
    const bottomEdge = viewportBottom - verticalInset;
    const cellRect = cell.getBoundingClientRect();
    let verticalDelta = 0;

    if (cellRect.top < topEdge) {
      verticalDelta = cellRect.top - topEdge;
    } else if (cellRect.bottom > bottomEdge) {
      verticalDelta = cellRect.bottom - bottomEdge;
    }

    if (verticalDelta !== 0) {
      if (mainCanScroll && main) {
        main.scrollBy({ top: verticalDelta, behavior });
      } else {
        window.scrollBy({ top: verticalDelta, behavior });
      }
    }

    const containerRect = container.getBoundingClientRect();
    const leftEdge = containerRect.left + 296 + 8;
    const pinnedSummaryWidth = window.matchMedia("(min-width: 1024px)").matches
      ? 192
      : 0;
    const rightEdge = containerRect.right - pinnedSummaryWidth - 8;
    let horizontalDelta = 0;

    if (cellRect.left < leftEdge) {
      horizontalDelta = cellRect.left - leftEdge;
    } else if (cellRect.right > rightEdge) {
      horizontalDelta = cellRect.right - rightEdge;
    }

    if (horizontalDelta !== 0) {
      container.scrollBy({ left: horizontalDelta, behavior });
    }
  }, [selectedCell, visibleStudents.length, dates]);

  const possibleEntries =
    visibleStudents.length * dates.filter((date) => !date.isSunday).length;
  const markedEntries = visibleStudents.reduce((total, student) => {
    const studentGrid = grid[student.id] ?? {};
    return (
      total +
      dates.filter((date) => !date.isSunday && studentGrid[date.date]).length
    );
  }, 0);
  const completionRate = possibleEntries
    ? Math.round((markedEntries / possibleEntries) * 100)
    : 0;
  const monthLabel = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));

  const saveMessage = {
    idle: "Ready to record",
    saving: "Saving changes…",
    saved: "All changes saved",
    error: "Save failed",
  }[saveState];

  if (studentsLoading) {
    return (
      <div
        role="status"
        className="flex min-h-40 items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 text-sm text-slate-300"
      >
        <LoaderCircle className="h-5 w-5 animate-spin text-blue-400" />
        Loading student register…
      </div>
    );
  }

  if (studentsError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-8 text-center"
      >
        <p className="text-sm font-medium text-rose-200">{studentsError}</p>
        <button
          type="button"
          onClick={() => setStudentRetry((retry) => retry + 1)}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!sortedStudents.length) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-12 text-center">
        <p className="text-base font-semibold text-white">
          {selectedStudentId
            ? "Student not found"
            : "No students to take attendance for"}
        </p>
        <p className="mt-2 text-sm text-slate-400">
          {selectedStudentId
            ? "The selected student may have been removed or is unavailable."
            : "Add students first, and they will appear in this register."}
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Monthly attendance register"
      aria-busy={attendanceLoading}
      className="w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0B1220] shadow-[0_24px_70px_rgba(0,0,0,0.28)]"
    >
      <div className="flex flex-col gap-4 border-b border-slate-800 bg-gradient-to-r from-[#101c31] via-[#0e192c] to-[#101a2d] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10 text-blue-300">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">
              {monthLabel}
            </p>
            <h2 className="mt-1 truncate text-base font-semibold text-white">
              Monthly attendance register
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {visibleStudents.length}{" "}
              {visibleStudents.length === 1 ? "student" : "students"} ·{" "}
              {markedEntries} of {possibleEntries} attendance days recorded
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
          <div className="w-36">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium text-slate-400">
              <span>Completion</span>
              <span>{completionRate}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Attendance completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionRate}
              className="h-1.5 overflow-hidden rounded-full bg-slate-700/80"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-[width] duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
          <p
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
              saveState === "error"
                ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
                : saveState === "saved"
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 bg-slate-950/50 text-slate-300"
            }`}
          >
            {saveState === "saving" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  saveState === "error"
                    ? "bg-rose-400"
                    : saveState === "saved"
                      ? "bg-emerald-400"
                      : "bg-slate-500"
                }`}
              />
            )}
            {saveMessage}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-slate-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <label className="relative block w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          />
          <input
            type="search"
            value={studentSearch}
            onChange={(event) => {
              setStudentSearch(event.target.value);
              moveSelection(0, selectedCell.column);
            }}
            placeholder="Find a student by name, roll, or class"
            aria-label="Filter attendance by student"
            className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950/70 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
        </label>
        <p className="text-xs text-slate-500">
          {visibleStudents.length === sortedStudents.length
            ? "Scroll across dates; student details stay pinned."
            : `Showing ${visibleStudents.length} of ${sortedStudents.length} students`}
        </p>
      </div>

      {attendanceError && (
        <div
          role="alert"
          className="flex flex-col gap-3 border-b border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-rose-200">{attendanceError}</p>
          <button
            type="button"
            onClick={reloadAttendance}
            className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-100 transition hover:bg-rose-500/10"
          >
            Retry loading
          </button>
        </div>
      )}

      {saveError && (
        <p
          role="alert"
          className="border-b border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-200"
        >
          {saveError}
        </p>
      )}

      {visibleStudents.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            No students match “{studentSearch}”
          </p>
          <button
            type="button"
            onClick={() => setStudentSearch("")}
            className="mt-2 text-xs font-medium text-blue-300 hover:text-blue-200"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="relative">
          {(attendanceLoading || attendanceError) && (
            <div className="absolute inset-0 z-50 flex items-center justify-center gap-3 bg-[#020817]/70 text-sm text-slate-200 backdrop-blur-[2px]">
              {attendanceLoading ? (
                <>
                  <LoaderCircle className="h-5 w-5 animate-spin text-blue-400" />
                  Loading monthly attendance…
                </>
              ) : (
                <span>Attendance is unavailable until records are loaded.</span>
              )}
            </div>
          )}
          <div
            ref={containerRef}
            tabIndex={0}
            aria-label="Scrollable attendance table"
            data-attendance-grid
            className="w-full overflow-x-auto"
          >
            <table className="w-full min-w-[1536px] table-fixed border-collapse text-left">
              <caption className="sr-only">
                Daily attendance for {monthLabel}
              </caption>
              <colgroup>
                <col className="w-[72px]" />
                <col className="w-20" />
                <col className="w-36" />
                {dates.map((date) => (
                  <col key={date.date} className="w-9" />
                ))}
                <col className="w-16" />
                <col className="w-16" />
                <col className="w-16" />
              </colgroup>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-40 border border-slate-800 bg-slate-900 px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-300"
                  >
                    Roll
                  </th>
                  <th
                    scope="col"
                    className="sticky left-[72px] z-40 border border-slate-800 bg-slate-900 px-2 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-300"
                  >
                    Class
                  </th>
                  <th
                    scope="col"
                    className="sticky left-[152px] z-40 border border-slate-800 bg-slate-900 px-2 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-300"
                  >
                    Student
                  </th>
                  {dates.map((date) => {
                    const weekday = new Date(
                      `${date.date}T12:00:00`
                    ).toLocaleDateString("en", { weekday: "short" });

                    return (
                      <th
                        key={date.date}
                        scope="col"
                        title={`${weekday}, ${date.date}`}
                        className={`border border-slate-800 px-0.5 py-2 text-center ${
                          date.isToday
                            ? "bg-blue-600 text-white"
                            : date.isSunday
                              ? "bg-blue-950/30 text-blue-300"
                              : "bg-slate-900 text-slate-300"
                        }`}
                      >
                        <span className="block text-[9px] font-medium uppercase opacity-70">
                          {weekday.slice(0, 2)}
                        </span>
                        <span className="block text-xs font-semibold">
                          {date.day}
                        </span>
                      </th>
                    );
                  })}
                  <th
                    scope="col"
                    className="border border-slate-800 bg-slate-900 px-1 py-3 text-center text-[10px] font-semibold uppercase text-emerald-300 lg:sticky lg:right-32 lg:z-30"
                  >
                    Present
                  </th>
                  <th
                    scope="col"
                    className="border border-slate-800 bg-slate-900 px-1 py-3 text-center text-[10px] font-semibold uppercase text-rose-300 lg:sticky lg:right-16 lg:z-30"
                  >
                    Absent
                  </th>
                  <th
                    scope="col"
                    className="border border-slate-800 bg-slate-900 px-1 py-3 text-center text-[10px] font-semibold uppercase text-amber-300 lg:sticky lg:right-0 lg:z-30"
                  >
                    Late
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.map((student, index) => (
                  <AttendanceRow
                    key={student.id}
                    student={student}
                    rowIndex={index}
                    dates={dates}
                    grid={grid}
                    selectedCell={selectedCell}
                    moveSelection={moveSelection}
                    setAttendance={setAttendance}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
