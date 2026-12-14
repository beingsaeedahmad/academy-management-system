"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { AttendanceRecord, Student } from "@/types";
import {
  deleteAttendance,
  getAttendance,
  saveAttendance,
} from "@/actions/attendanceActions";

import { createAttendanceGrid } from "./attendanceData";
import {
  AttendanceGrid,
  AttendanceStatus,
  SelectedCell,
} from "./attendanceTypes";
import {
  formatDate,
  generateMonthDates,
  getCurrentMonth,
  getCurrentYear,
  getTodayColumn,
} from "./attendanceUtils";

const VALID_STATUSES: AttendanceStatus[] = ["", "P", "A", "L", "H"];

function isAttendanceStatus(status: string): status is AttendanceStatus {
  return VALID_STATUSES.some((validStatus) => validStatus === status);
}

export default function useAttendanceGrid(students: Student[]) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [year, setYear] = useState(getCurrentYear());
  const dates = useMemo(
    () => generateMonthDates(year, month),
    [month, year]
  );
  const [grid, setGrid] = useState<AttendanceGrid>({});
  const [selectedCell, setSelectedCell] = useState<SelectedCell>({
    row: 0,
    column: Math.max(getTodayColumn(dates), 0),
  });
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedAttendanceKey, setLoadedAttendanceKey] = useState<string | null>(
    null
  );
  const [loadError, setLoadError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const saveSequenceRef = useRef(0);

  const requestKey = `${year}:${month}:${reloadKey}:${students
    .map((student) => student.id)
    .join(",")}`;
  const attendanceLoading =
    students.length > 0 && loadedAttendanceKey !== requestKey;
  const attendanceError =
    loadError?.key === requestKey ? loadError.message : null;

  useEffect(() => {
    const handleAutomaticAttendance = () => {
      setReloadKey((current) => current + 1);
    };

    window.addEventListener(
      "attendance-auto-marked",
      handleAutomaticAttendance
    );
    return () =>
      window.removeEventListener(
        "attendance-auto-marked",
        handleAutomaticAttendance
      );
  }, []);

  useEffect(() => {
    if (!students.length) return;

    let active = true;

    async function loadAttendance() {
      try {
        const records = await getAttendance(month, year);
        if (!active) return;

        const nextGrid = createAttendanceGrid(students);
        records.forEach((record: AttendanceRecord) => {
          if (!isAttendanceStatus(record.status)) return;

          const date = formatDate(new Date(record.date));
          if (nextGrid[record.studentId]) {
            nextGrid[record.studentId][date] = record.status;
          }
        });

        setGrid(nextGrid);
        setLoadError(null);
      } catch (error) {
        console.error("LOAD ATTENDANCE ERROR:", error);
        if (active) {
          setLoadError({
            key: requestKey,
            message: "Attendance records could not be loaded. Please try again.",
          });
        }
      } finally {
        if (active) setLoadedAttendanceKey(requestKey);
      }
    }

    void loadAttendance();

    return () => {
      active = false;
    };
  }, [students, month, year, reloadKey, requestKey]);

  const setAttendance = useCallback(
    (
      studentId: string,
      date: string,
      status: AttendanceStatus
    ) => {
      const requestSequence = ++saveSequenceRef.current;
      setSaveState("saving");
      setSaveError(null);

      const persist = async () => {
        try {
          if (status === "") {
            await deleteAttendance(studentId, date);
          } else {
            await saveAttendance(studentId, date, status);
          }

          setGrid((current) => ({
            ...current,
            [studentId]: {
              ...current[studentId],
              [date]: status,
            },
          }));
          window.dispatchEvent(new Event("attendance-updated"));

          if (requestSequence === saveSequenceRef.current) {
            setSaveState("saved");
          }
        } catch (error) {
          console.error("SAVE ATTENDANCE ERROR:", error);
          if (requestSequence === saveSequenceRef.current) {
            setSaveState("error");
            setSaveError(
              "Attendance could not be saved. Choose the status again to retry."
            );
          }
        }
      };

      saveQueueRef.current = saveQueueRef.current.then(persist, persist);
      return saveQueueRef.current;
    },
    []
  );

  const moveSelection = useCallback((row: number, column: number) => {
    setSelectedCell({ row, column });
  }, []);

  const resetSelectionRow = useCallback(() => {
    setSelectedCell((current) => ({ ...current, row: 0 }));
  }, []);

  const changeMonth = useCallback(
    (newMonth: number, newYear: number) => {
      if (newMonth === month && newYear === year) return;

      const nextDates = generateMonthDates(newYear, newMonth);
      const todayColumn = getTodayColumn(nextDates);
      setSelectedCell((current) => ({
        row: current.row,
        column:
          todayColumn >= 0
            ? todayColumn
            : Math.min(current.column, nextDates.length - 1),
      }));
      setMonth(newMonth);
      setYear(newYear);
      setSaveState("idle");
      setSaveError(null);
      saveSequenceRef.current += 1;
    },
    [month, year]
  );

  const reloadAttendance = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const focusToday = useCallback(() => {
    setSelectedCell({
      row: 0,
      column: Math.max(getTodayColumn(dates), 0),
    });
  }, [dates]);

  return {
    month,
    year,
    dates,
    grid,
    selectedCell,
    attendanceLoading,
    attendanceError,
    saveState,
    saveError,
    setAttendance,
    moveSelection,
    resetSelectionRow,
    changeMonth,
    reloadAttendance,
    focusToday,
  };
}
