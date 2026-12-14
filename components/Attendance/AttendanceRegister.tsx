"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import AttendanceRow from "./AttendanceRow";
import useAttendanceGrid from "./useAttendanceGrid";
import useKeyboardNavigation from "./useKeyboardNavigation";

import { getStudents } from "@/actions/studentActions";
import { Student } from "@/types";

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

  // ✅ Sort only once and use everywhere
  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          sensitivity: "base",
        })
      ),
    [students]
  );

  const {
    dates,
    grid,
    selectedCell,
    moveSelection,
    setAttendance,
    changeMonth,
  } = useAttendanceGrid(sortedStudents);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastMoveTimeRef = useRef<number>(0);

  useEffect(() => {
    async function loadStudents() {
      try {
        const data = await getStudents();
        const filtered = selectedStudentId
          ? data.filter((student) => student.id === selectedStudentId)
          : data;
        setStudents(filtered);
      } catch (error) {
        console.error(
          "LOAD STUDENTS ERROR:",
          error
        );
      }
    }

    loadStudents();
  }, [selectedStudentId]);

  useEffect(() => {
    changeMonth(month, year);
  }, [month, year, changeMonth]);

  useKeyboardNavigation({
    dates,
    selectedCell,
    totalRows: sortedStudents.length,
    moveSelection,
    setAttendance,
    studentIds: sortedStudents.map(
      (student) => student.id
    ),
    grid,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cell = container.querySelector(
      "[data-selected='true']"
    ) as HTMLElement | null;

    if (!cell) return;

    const now = performance.now();
    const isRapidRepeat = now - lastMoveTimeRef.current < 110;
    lastMoveTimeRef.current = now;
    const scrollBehavior: ScrollBehavior = isRapidRepeat ? "auto" : "smooth";

    // 1. Keep the register container itself framed comfortably below the 72px sticky Navbar
    const initialContainerRect = container.getBoundingClientRect();
    const navbarHeight = 84;
    if (initialContainerRect.top < navbarHeight) {
      window.scrollBy({
        top: initialContainerRect.top - navbarHeight,
        behavior: scrollBehavior,
      });
    } else if (
      initialContainerRect.top > window.innerHeight - 160 &&
      initialContainerRect.bottom > window.innerHeight
    ) {
      window.scrollBy({
        top: Math.min(
          initialContainerRect.top - navbarHeight,
          initialContainerRect.bottom - window.innerHeight + 24
        ),
        behavior: scrollBehavior,
      });
    }

    // 2. Scroll inside the register so the focused cell and register move together
    const containerRect = container.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const thead = container.querySelector("thead");
    const headerHeight = thead ? thead.getBoundingClientRect().height : 34;

    const stickyColsWidth = 72 + 80 + 144; // Roll No + Class + Student Name
    const verticalBuffer = 48; // ~1.5 rows lead margin so register scrolls with focus
    const horizontalBuffer = 24;

    let deltaY = 0;
    const safeTop = containerRect.top + headerHeight + verticalBuffer;
    const safeBottom = containerRect.bottom - verticalBuffer;

    if (cellRect.top < safeTop) {
      deltaY = cellRect.top - safeTop;
    } else if (cellRect.bottom > safeBottom) {
      deltaY = cellRect.bottom - safeBottom;
    }

    let deltaX = 0;
    const safeLeft = containerRect.left + stickyColsWidth + horizontalBuffer;
    const safeRight = containerRect.right - horizontalBuffer;

    if (cellRect.left < safeLeft) {
      deltaX = cellRect.left - safeLeft;
    } else if (cellRect.right > safeRight) {
      deltaX = cellRect.right - safeRight;
    }

    if (deltaY !== 0 || deltaX !== 0) {
      container.scrollBy({
        top: deltaY,
        left: deltaX,
        behavior: scrollBehavior,
      });
    }

    // Prevent browser default focus jump that ignores sticky headers
    cell.focus({ preventScroll: true });
  }, [selectedCell]);

  return (
    <div
      className="
        w-full
        rounded-xl
        border
        border-slate-800
        bg-[#0F172A]
        shadow-xl
      "
    >
  <div
   ref={containerRef}
   className="
     max-h-[calc(100vh-145px)]
     w-full
     overflow-auto
     rounded-xl
     scrollbar-thin
     scrollbar-thumb-slate-700
     scrollbar-track-transparent
   "
 >
     <table
  className="
    w-full
    table-fixed
    border-collapse
  "
>
          <colgroup>
            <col className="w-[72px]" />
            <col className="w-20" />
            <col className="w-36" />
            {dates.map((date) => (
              <col key={date.date} />
            ))}
            <col className="w-16" />
            <col className="w-16" />
          </colgroup>

          <thead className="sticky top-0 z-30">
            <tr>
              <th
                className="
                  sticky
                  left-0
                  z-40
                  border
                  border-slate-700
                  bg-[#0F172A]
                  py-2
                  text-xs
                  font-bold
                "
              >
                Roll No
              </th>

              <th
                className="
                  sticky
                  left-[72px]
                  z-40
                  border
                  border-slate-700
                  bg-[#0F172A]
                  px-2
                  text-left
                  text-xs
                  font-bold
                "
              >
                Class
              </th>

              <th
                className="
                  sticky
                  left-[152px]
                  z-40
                  border
                  border-slate-700
                  bg-[#0F172A]
                  px-2
                  text-left
                  text-xs
                  font-bold
                "
              >
                Student Name
              </th>

              {dates.map((date) => (
                <th
                  key={date.date}
                  className={`
                    h-8
                    border
                    border-slate-700
                    text-[11px]
                    font-bold
                    text-center
                    ${
                      date.isSunday
                        ? "bg-red-900 text-red-200"
                        : "bg-[#0F172A]"
                    }
                    ${
                      date.isToday
                        ? "bg-blue-700 text-white"
                        : ""
                    }
                  `}
                >
                  {date.day}
                </th>
              ))}

              <th
                className="
                  border
                  border-slate-700
                  bg-[#0F172A]
                  py-2
                  text-xs
                  font-bold
                  text-green-400
                "
              >
                Present
              </th>

              <th
                className="
                  border
                  border-slate-700
                  bg-[#0F172A]
                  py-2
                  text-xs
                  font-bold
                  text-red-400
                "
              >
                Absent
              </th>
            </tr>
          </thead>

          <tbody>
            {sortedStudents.map(
              (student, index) => (
                <AttendanceRow
                  key={student.id}
                  student={student}
                  rowIndex={index}
                  dates={dates}
                  grid={grid}
                  selectedCell={
                    selectedCell
                  }
                  moveSelection={
                    moveSelection
                  }
                  setAttendance={
                    setAttendance
                  }
                />
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}