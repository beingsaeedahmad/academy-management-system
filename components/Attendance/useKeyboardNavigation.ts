"use client";

import { useEffect } from "react";

import {
  AttendanceColumn,
  AttendanceGrid,
  AttendanceStatus,
  SelectedCell,
} from "./attendanceTypes";

const ATTENDANCE_SPACE_CYCLE: AttendanceStatus[] = [
  "",
  "P",
  "A",
  "L",
  "H",
];

interface Props {
  dates: AttendanceColumn[];

  selectedCell: SelectedCell;

  totalRows: number;

  moveSelection: (
    row: number,
    column: number
  ) => void;

  setAttendance: (
    studentId: string,
    date: string,
    status: AttendanceStatus
  ) => void;

  studentIds: string[];

  grid: AttendanceGrid;
  disabled?: boolean;
}

export default function useKeyboardNavigation({
  dates,
  selectedCell,
  totalRows,
  moveSelection,
  setAttendance,
  studentIds,
  grid,
  disabled = false,
}: Props) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (disabled) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (!target?.closest("[data-attendance-grid]")) return;
      if (totalRows === 0 || dates.length === 0) return;

      const { row, column } = selectedCell;
      const currentCol = dates[column];
      const currentStudentId = studentIds[row];

      switch (e.key) {
        /* ================= Arrow Right ================= */

        case "ArrowRight":
          e.preventDefault();

          if (column < dates.length - 1) {
            moveSelection(row, column + 1);
          }

          break;

        /* ================= Arrow Left ================= */

        case "ArrowLeft":
          e.preventDefault();

          if (column > 0) {
            moveSelection(row, column - 1);
          }

          break;

        /* ================= Arrow Up ================= */

        case "ArrowUp":
          e.preventDefault();

          if (row > 0) {
            moveSelection(row - 1, column);
          }

          break;

        /* ================= Arrow Down ================= */

        case "ArrowDown":
          e.preventDefault();

          if (row < totalRows - 1) {
            moveSelection(row + 1, column);
          }

          break;

        /* ================= Present ================= */

        case "p":
        case "P":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            setAttendance(currentStudentId, currentCol.date, "P");
          }

          break;

        /* ================= Absent ================= */

        case "a":
        case "A":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            setAttendance(currentStudentId, currentCol.date, "A");
          }

          break;

        /* ================= Leave ================= */

        case "l":
        case "L":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            setAttendance(currentStudentId, currentCol.date, "L");
          }

          break;

        /* ================= Holiday ================= */

        case "h":
        case "H":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            setAttendance(currentStudentId, currentCol.date, "H");
          }

          break;

        /* ================= Clear attendance ================= */

        case "Delete":
        case "Backspace":
        case "0":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            setAttendance(currentStudentId, currentCol.date, "");
          }

          break;

        /* ================= Cycle attendance status ================= */

        case " ":
          e.preventDefault();

          if (currentCol && currentStudentId && !currentCol.isSunday) {
            const currentStatus =
              grid?.[currentStudentId]?.[currentCol.date] ?? "";
            const nextIndex =
              (ATTENDANCE_SPACE_CYCLE.indexOf(currentStatus) + 1) %
              ATTENDANCE_SPACE_CYCLE.length;
            const nextStatus = ATTENDANCE_SPACE_CYCLE[nextIndex];

            setAttendance(currentStudentId, currentCol.date, nextStatus);
          }

          break;

        /* ================= Tab ================= */

        case "Tab": {
          let nextRow = row;
          let nextColumn = column;
          if (e.shiftKey) {
            if (column > 0) {
              nextColumn -= 1;
            } else if (row > 0) {
              nextRow -= 1;
              nextColumn = dates.length - 1;
            } else {
              break;
            }
          } else if (column < dates.length - 1) {
            nextColumn += 1;
          } else if (row < totalRows - 1) {
            nextRow += 1;
            nextColumn = 0;
          } else {
            break;
          }

          e.preventDefault();
          moveSelection(nextRow, nextColumn);
          break;
        }

        /* ================= PageUp / PageDown ================= */

        case "PageUp":
          e.preventDefault();
          moveSelection(Math.max(0, row - 8), column);
          break;

        case "PageDown":
          e.preventDefault();
          moveSelection(Math.min(totalRows - 1, row + 8), column);
          break;

        /* ================= Enter ================= */

        case "Enter":
          if (row < totalRows - 1) {
            e.preventDefault();
            moveSelection(row + 1, column);
          }

          break;

        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        onKeyDown
      );
    };
  }, [
    dates,
    selectedCell,
    totalRows,
    moveSelection,
    setAttendance,
    studentIds,
    grid,
    disabled,
  ]);
}