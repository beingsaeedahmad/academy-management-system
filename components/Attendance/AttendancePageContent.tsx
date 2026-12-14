"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { autoMarkUnrecordedAttendance } from "@/actions/attendanceActions";
import AttendanceToolbar from "./AttendanceToolbar";
import AttendanceRegister from "./AttendanceRegister";
import AttendanceLegend from "./AttendanceLegend";
import AttendanceOverviewCards from "./AttendanceOverviewCards";
import { formatDate } from "./attendanceUtils";

const AUTO_ATTENDANCE_LAST_DATE_KEY = "academy-attendance-last-auto-date";
const AUTO_ATTENDANCE_BATCH_SIZE = 31;

function parseDateKey(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, yearValue, monthValue, dayValue] = match;
  const date = new Date(
    Number(yearValue),
    Number(monthValue) - 1,
    Number(dayValue),
    12
  );

  if (
    date.getFullYear() !== Number(yearValue) ||
    date.getMonth() !== Number(monthValue) - 1 ||
    date.getDate() !== Number(dayValue)
  ) {
    return null;
  }

  return date;
}

function getMissedDateKeys(lastSeenDate: string, today: string) {
  const date = parseDateKey(lastSeenDate);
  if (!date) return [];

  const dates: string[] = [];
  while (formatDate(date) < today) {
    dates.push(formatDate(date));
    date.setDate(date.getDate() + 1);
  }

  return dates;
}

export default function AttendancePageContent() {
  const searchParams = useSearchParams();
  const selectedStudentId = searchParams.get("studentId");
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [autoMarkMessage, setAutoMarkMessage] = useState<string | null>(null);
  const [autoMarkError, setAutoMarkError] = useState<string | null>(null);
  const [autoMarkRetry, setAutoMarkRetry] = useState(0);
  const [autoMarking, setAutoMarking] = useState(false);
  const lastSeenDateRef = useRef(formatDate(new Date()));
  const autoMarkingRef = useRef(false);
  const dateTrackingUnavailableRef = useRef(false);

  useEffect(() => {
    let active = true;
    let midnightTimer: number;
    const currentDate = formatDate(new Date());

    try {
      const savedDate = localStorage.getItem(AUTO_ATTENDANCE_LAST_DATE_KEY);
      if (
        savedDate &&
        parseDateKey(savedDate) &&
        savedDate <= currentDate
      ) {
        lastSeenDateRef.current = savedDate;
      } else {
        lastSeenDateRef.current = currentDate;
        localStorage.setItem(AUTO_ATTENDANCE_LAST_DATE_KEY, currentDate);
      }
      dateTrackingUnavailableRef.current = false;
    } catch (error) {
      console.error("AUTO ATTENDANCE DATE TRACKING ERROR:", error);
      dateTrackingUnavailableRef.current = true;
    }

    async function checkForDateChange() {
      if (dateTrackingUnavailableRef.current) {
        setAutoMarkError(
          "Automatic attendance date tracking is unavailable in this browser."
        );
        return;
      }

      if (autoMarkingRef.current) return;

      const now = new Date();
      const todayKey = formatDate(now);
      if (todayKey <= lastSeenDateRef.current) return;

      const missedDates = getMissedDateKeys(
        lastSeenDateRef.current,
        todayKey
      );
      if (!missedDates.length) {
        lastSeenDateRef.current = todayKey;
        return;
      }

      setMonth(now.getMonth() + 1);
      setYear(now.getFullYear());
      autoMarkingRef.current = true;
      setAutoMarking(true);
      setAutoMarkError(null);
      setAutoMarkMessage(null);

      try {
        let markedCount = 0;
        for (
          let index = 0;
          index < missedDates.length;
          index += AUTO_ATTENDANCE_BATCH_SIZE
        ) {
          markedCount += await autoMarkUnrecordedAttendance(
            missedDates.slice(index, index + AUTO_ATTENDANCE_BATCH_SIZE)
          );
        }

        if (!active) return;

        lastSeenDateRef.current = todayKey;
        let trackingError: unknown = null;
        try {
          localStorage.setItem(AUTO_ATTENDANCE_LAST_DATE_KEY, todayKey);
        } catch (error) {
          trackingError = error;
          console.error("AUTO ATTENDANCE DATE TRACKING ERROR:", error);
        }

        if (markedCount > 0) {
          setAutoMarkMessage(
            `Automatically marked ${markedCount} unrecorded attendance entries Present.`
          );
          window.dispatchEvent(new Event("attendance-updated"));
          window.dispatchEvent(new Event("attendance-auto-marked"));
        } else {
          setAutoMarkMessage(null);
        }

        if (trackingError) {
          setAutoMarkError(
            "Attendance was saved, but automatic date tracking could not be updated."
          );
        }
      } catch (error) {
        console.error("AUTO MARK ATTENDANCE ERROR:", error);
        if (active) {
          setAutoMarkError(
            "Automatic attendance could not be saved. It will retry; you can also retry now."
          );
        }
      } finally {
        autoMarkingRef.current = false;
        if (active) setAutoMarking(false);
      }
    }

    function scheduleMidnightCheck() {
      const now = new Date();
      const nextMidnight = new Date(now);
      nextMidnight.setHours(24, 0, 0, 150);
      midnightTimer = window.setTimeout(() => {
        void checkForDateChange();
        if (active) scheduleMidnightCheck();
      }, nextMidnight.getTime() - now.getTime());
    }

    const interval = window.setInterval(() => {
      void checkForDateChange();
    }, 30_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkForDateChange();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleVisibilityChange);
    void checkForDateChange();
    scheduleMidnightCheck();

    return () => {
      active = false;
      window.clearTimeout(midnightTimer);
      window.clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
      window.removeEventListener("focus", handleVisibilityChange);
    };
  }, [autoMarkRetry]);

  return (
    <div className="text-white">
      <div className="w-full space-y-6 px-4 py-6 lg:px-8">
        <AttendanceOverviewCards />

        <AttendanceToolbar
          month={month}
          year={year}
          onMonthChange={(m, y) => {
            setMonth(m);
            setYear(y);
          }}
        />

        {autoMarkMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
          >
            <span>{autoMarkMessage}</span>
            <button
              type="button"
              onClick={() => setAutoMarkMessage(null)}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {autoMarkError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{autoMarkError}</span>
            <button
              type="button"
              disabled={autoMarking}
              onClick={() => setAutoMarkRetry((retry) => retry + 1)}
              className="shrink-0 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
            >
              {autoMarking ? "Retrying…" : "Retry"}
            </button>
          </div>
        )}

        <AttendanceRegister
          month={month}
          year={year}
          selectedStudentId={selectedStudentId}
        />

        <AttendanceLegend />
      </div>
    </div>
  );
}