"use client";

import AttendanceCell from "./AttendanceCell";
import {
  AttendanceColumn,
  AttendanceGrid,
  AttendanceStatus,
  SelectedCell,
  Student,
} from "./attendanceTypes";

interface Props {
  student: Student;
  rowIndex: number;
  dates: AttendanceColumn[];
  grid: AttendanceGrid;
  selectedCell: SelectedCell;
  moveSelection: (row: number, column: number) => void;
  setAttendance: (
    studentId: string,
    date: string,
    status: AttendanceStatus
  ) => void;
}

export default function AttendanceRow({
  student,
  rowIndex,
  dates,
  grid,
  selectedCell,
  moveSelection,
  setAttendance,
}: Props) {
  const studentGrid = grid[student.id] ?? {};
  const presentCount = dates.filter(
    (date) => studentGrid[date.date] === "P"
  ).length;
  const absentCount = dates.filter(
    (date) => studentGrid[date.date] === "A"
  ).length;
  const lateCount = dates.filter(
    (date) => studentGrid[date.date] === "L"
  ).length;
  const isSelectedRow = selectedCell.row === rowIndex;

  return (
    <tr className="group">
      <th
        scope="row"
        className={`sticky left-0 z-20 w-[72px] border border-slate-800 px-2 text-center text-xs font-semibold ${
          isSelectedRow
            ? "bg-blue-950 text-white"
            : "bg-[#020817] text-slate-300 group-hover:bg-slate-900"
        }`}
      >
        {student.rollNumber || "—"}
      </th>
      <td
        title={student.className}
        className={`sticky left-[72px] z-20 w-20 max-w-20 truncate border border-slate-800 px-2 text-center text-xs ${
          isSelectedRow
            ? "bg-blue-950 text-slate-200"
            : "bg-[#020817] text-slate-400 group-hover:bg-slate-900"
        }`}
      >
        {student.className}
      </td>
      <td
        title={student.name}
        className={`sticky left-[152px] z-20 w-36 max-w-36 truncate border border-slate-800 px-2 text-xs font-medium ${
          isSelectedRow
            ? "bg-blue-950 text-white"
            : "bg-[#020817] text-slate-200 group-hover:bg-slate-900"
        }`}
      >
        {student.name}
      </td>

      {dates.map((date, columnIndex) => (
        <AttendanceCell
          key={date.date}
          status={studentGrid[date.date] ?? ""}
          isSelected={
            isSelectedRow && selectedCell.column === columnIndex
          }
          isToday={date.isToday}
          isSunday={date.isSunday}
          studentName={student.name}
          date={date.date}
          onClick={() => moveSelection(rowIndex, columnIndex)}
          onChange={(newStatus) =>
            setAttendance(student.id, date.date, newStatus)
          }
        />
      ))}

      <td className="border border-slate-800 bg-slate-950/95 text-center text-xs font-semibold text-emerald-300 lg:sticky lg:right-32 lg:z-20">
        {presentCount}
      </td>
      <td className="border border-slate-800 bg-slate-950/95 text-center text-xs font-semibold text-rose-300 lg:sticky lg:right-16 lg:z-20">
        {absentCount}
      </td>
      <td className="border border-slate-800 bg-slate-950/95 text-center text-xs font-semibold text-amber-300 lg:sticky lg:right-0 lg:z-20">
        {lateCount}
      </td>
    </tr>
  );
}
