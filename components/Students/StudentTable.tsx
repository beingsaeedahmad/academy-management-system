"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Pencil,
  Trash2,
  GraduationCap,
  SearchX,
  Phone,
  Calendar,
  ArrowUpDown,
  Wallet,
  School,
} from "lucide-react";
import { useRouter } from "next/navigation";

import EditStudentModal from "./EditStudentModal";
import DeleteStudentModal from "./DeleteStudentModal";

import { getStudents, deleteStudent } from "@/actions/studentActions";
import { Student } from "@/types";
import {
  filterStudentsByType,
  isFeeDefaulter,
  StudentFilterType,
} from "./studentFilters";

type SortField = "name" | "fatherName" | "className" | "monthlyFees" | "admissionDate";

interface Props {
  onView: (student: Student) => void;
  search: string;
  filter: StudentFilterType;
  students?: Student[];
  onStudentsChanged?: () => Promise<void> | void;
}

function formatAdmissionDate(value: Date | string | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatPhone(phone?: string | null) {
  const cleaned = phone?.trim();
  if (!cleaned) return null;
  if (/^03\d{9}$/.test(cleaned)) {
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`;
  }
  return cleaned;
}

function getCurrentMonthFeeTag(student: Student) {
  if (isFeeDefaulter(student)) {
    return { label: "Defaulter", color: "text-rose-400" };
  }

  const now = new Date();
  const currentFee = student.fees?.find(
    (f) => f.month === now.getMonth() + 1 && f.year === now.getFullYear()
  );

  if (!currentFee) {
    return { label: "Fee cycle active", color: "text-slate-500" };
  }

  const remaining =
    Number(currentFee.totalFee ?? 0) - Number(currentFee.paidAmount ?? 0);
  if (remaining <= 0 || currentFee.status === "Paid") {
    return { label: "Current month paid", color: "text-emerald-400" };
  }
  return {
    label: `Rs. ${remaining.toLocaleString()} due`,
    color: "text-amber-400",
  };
}

export default function StudentTable({
  onView,
  search,
  filter,
  students: externalStudents,
  onStudentsChanged,
}: Props) {
  const [internalStudents, setInternalStudents] = useState<Student[]>([]);
  const students = externalStudents ?? internalStudents;

  const [classFilter, setClassFilter] = useState("All");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (externalStudents !== undefined) return;
    let active = true;

    getStudents()
      .then((data) => {
        if (!active) return;
        setInternalStudents(
          data.sort((a: Student, b: Student) => a.name.localeCompare(b.name))
        );
      })
      .catch((error) => {
        console.error("STUDENTS LOAD ERROR:", error);
      });

    return () => {
      active = false;
    };
  }, [externalStudents]);

  const availableClasses = useMemo(() => {
    return Array.from(
      new Set(students.map((s) => s.className).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const byCard = filterStudentsByType(students, filter);
    const query = search.trim().toLowerCase();

    const filtered = byCard.filter((student) => {
      if (classFilter !== "All" && student.className !== classFilter) {
        return false;
      }

      if (!query) return true;

      return (
        student.name.toLowerCase().includes(query) ||
        student.fatherName.toLowerCase().includes(query) ||
        student.className.toLowerCase().includes(query) ||
        student.admissionNo.toLowerCase().includes(query) ||
        student.rollNumber.toLowerCase().includes(query) ||
        student.phone.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "fatherName":
          comparison = (a.fatherName || "").localeCompare(
            b.fatherName || "",
            undefined,
            { sensitivity: "base" }
          );
          break;
        case "className":
          comparison = (a.className || "").localeCompare(
            b.className || "",
            undefined,
            { numeric: true }
          );
          break;
        case "monthlyFees":
          comparison = Number(a.monthlyFees ?? 0) - Number(b.monthlyFees ?? 0);
          break;
        case "admissionDate":
          comparison =
            new Date(a.admissionDate).getTime() -
            new Date(b.admissionDate).getTime();
          break;
        default:
          comparison = a.name.localeCompare(b.name, undefined, {
            sensitivity: "base",
          });
      }

      return sortAsc ? comparison : -comparison;
    });
  }, [students, filter, search, classFilter, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;

    try {
      setDeleting(true);
      await deleteStudent(selectedStudent.id);

      if (externalStudents === undefined) {
        setInternalStudents((prev) =>
          prev.filter((student) => student.id !== selectedStudent.id)
        );
      }
      if (onStudentsChanged) {
        await onStudentsChanged();
      }

      setDeleteModal(false);
      setSelectedStudent(null);
    } catch (error) {
      console.error(error);
      alert("Failed to delete student.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/80 to-slate-950/95 shadow-[0_14px_45px_rgba(2,6,23,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 to-transparent" />

        {/* Table Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-400/20">
              <GraduationCap size={19} />
            </div>

            <div>
              <h3 className="text-sm font-semibold tracking-tight text-white">
                Student Directory
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {filteredStudents.length}{" "}
                {filteredStudents.length === 1 ? "student" : "students"} listed
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Class Filter */}
            <div className="relative">
              <School
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="h-9 appearance-none rounded-xl border border-white/[0.08] bg-slate-950/80 pl-8 pr-4 text-xs font-medium text-slate-200 outline-none transition focus:border-blue-500/60"
              >
                <option value="All">All Classes</option>
                {availableClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value as SortField);
                setSortAsc(e.target.value !== "admissionDate");
              }}
              className="h-9 rounded-xl border border-white/[0.08] bg-slate-950/80 px-3 text-xs font-medium text-slate-200 outline-none transition focus:border-blue-500/60"
            >
              <option value="name">Sort: Student Name</option>
              <option value="fatherName">Sort: Father Name</option>
              <option value="className">Sort: Class</option>
              <option value="monthlyFees">Sort: Monthly Fee</option>
              <option value="admissionDate">Sort: Admission Date</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px]">
            <thead>
              <tr className="border-b border-white/[0.06] bg-slate-900/65 text-left">
                <th className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <button
                    type="button"
                    onClick={() => toggleSort("name")}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <span>Student</span>
                    <ArrowUpDown size={12} className="text-slate-500" />
                  </button>
                </th>

                <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <button
                    type="button"
                    onClick={() => toggleSort("fatherName")}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <span>Father / Guardian</span>
                    <ArrowUpDown size={12} className="text-slate-500" />
                  </button>
                </th>

                <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <button
                    type="button"
                    onClick={() => toggleSort("className")}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <span>Class &amp; Enrolled</span>
                    <ArrowUpDown size={12} className="text-slate-500" />
                  </button>
                </th>

                <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Contact Phone
                </th>

                <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <button
                    type="button"
                    onClick={() => toggleSort("monthlyFees")}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <span>Monthly Fee</span>
                    <ArrowUpDown size={12} className="text-slate-500" />
                  </button>
                </th>

                <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>

                <th className="px-6 py-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20">
                    <div className="flex flex-col items-center justify-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-slate-900">
                        <SearchX size={22} className="text-slate-500" />
                      </div>
                      <p className="mt-4 text-sm font-semibold text-slate-300">
                        No students found
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try adjusting your search query, class filter, or card filter
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const formattedPhone = formatPhone(student.phone);
                  const feeTag = getCurrentMonthFeeTag(student);

                  return (
                    <tr
                      key={student.id}
                      className="group transition-colors hover:bg-slate-900/60"
                    >
                      {/* Student (Name + Roll No + Admission No) */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          {student.photo ? (
                            <img
                              src={student.photo}
                              alt={student.name}
                              className="h-10 w-10 shrink-0 rounded-xl border border-white/10 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/25 to-cyan-500/15 text-sm font-bold text-cyan-300 ring-1 ring-inset ring-blue-400/25">
                              {student.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onView(student)}
                              className="truncate text-left text-sm font-semibold text-white transition-colors hover:text-cyan-300"
                            >
                              {student.name}
                            </button>

                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md border border-white/[0.08] bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                                {student.rollNumber}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {student.admissionNo}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Father / Guardian */}
                      <td className="px-5 py-4">
                        {student.fatherName?.trim() ? (
                          <div>
                            <p className="text-sm font-medium text-slate-200">
                              {student.fatherName}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              Father / Guardian
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs italic text-slate-600">
                            Not provided
                          </span>
                        )}
                      </td>

                      {/* Class & Admission Date */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-flex items-center rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
                            Class {student.className}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Calendar size={11} className="text-slate-500" />
                            {formatAdmissionDate(student.admissionDate)}
                          </span>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4">
                        {formattedPhone ? (
                          <a
                            href={`tel:${student.phone}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.06] bg-slate-950/60 px-2.5 py-1.5 text-xs font-medium tabular-nums text-slate-200 transition hover:border-cyan-500/30 hover:text-cyan-300"
                          >
                            <Phone size={12} className="text-cyan-400" />
                            {formattedPhone}
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/[0.08] px-2.5 py-1 text-[11px] text-slate-500">
                            <Phone size={11} className="text-slate-600" />
                            No phone
                          </span>
                        )}
                      </td>

                      {/* Monthly Fee */}
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-bold tabular-nums text-white">
                            Rs. {Number(student.monthlyFees ?? 0).toLocaleString()}
                          </p>
                          <p className={`mt-0.5 text-[11px] font-medium ${feeTag.color}`}>
                            {feeTag.label}
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            student.status === "Active"
                              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                              : "border-rose-500/25 bg-rose-500/10 text-rose-300"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              student.status === "Active"
                                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
                                : "bg-rose-400"
                            }`}
                          />
                          {student.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView(student)}
                            title="View student profile"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-blue-500/10 text-blue-400 transition hover:border-blue-500/30 hover:bg-blue-500/20"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/fees?studentId=${student.id}`)
                            }
                            title="Open student fee ledger"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-emerald-500/10 text-emerald-400 transition hover:border-emerald-500/30 hover:bg-emerald-500/20"
                          >
                            <Wallet size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditStudent(student)}
                            title="Edit student"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-amber-500/10 text-amber-400 transition hover:border-amber-500/30 hover:bg-amber-500/20"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(student);
                              setDeleteModal(true);
                            }}
                            title="Delete student"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-rose-500/10 text-rose-400 transition hover:border-rose-500/30 hover:bg-rose-500/20"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {filteredStudents.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-slate-950/30 px-6 py-3.5 text-xs">
            <span className="text-slate-400">
              Showing{" "}
              <strong className="tabular-nums text-white">
                {filteredStudents.length}
              </strong>{" "}
              of{" "}
              <strong className="tabular-nums text-slate-200">
                {students.length}
              </strong>{" "}
              students
            </span>

            <span className="text-[11px] uppercase tracking-wider text-slate-500">
              Sorted by {sortField === "fatherName" ? "Father Name" : sortField === "className" ? "Class" : sortField === "monthlyFees" ? "Monthly Fee" : sortField === "admissionDate" ? "Admission Date" : "Name"} ({sortAsc ? "Asc" : "Desc"})
            </span>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editStudent && (
        <EditStudentModal
          student={editStudent}
          open={true}
          onClose={() => setEditStudent(null)}
          onUpdated={async () => {
            if (externalStudents === undefined) {
              const data = await getStudents();
              setInternalStudents(
                (data as Student[]).sort((a: Student, b: Student) =>
                  a.name.localeCompare(b.name)
                )
              );
            }
            if (onStudentsChanged) {
              await onStudentsChanged();
            }

            setEditStudent(null);
            router.refresh();
          }}
        />
      )}

      {/* Delete Modal */}
      <DeleteStudentModal
        open={deleteModal}
        loading={deleting}
        studentName={selectedStudent?.name ?? ""}
        admissionNo={selectedStudent?.admissionNo ?? ""}
        rollNumber={selectedStudent?.rollNumber ?? ""}
        className={selectedStudent?.className ?? ""}
        onClose={() => {
          if (deleting) return;
          setDeleteModal(false);
          setSelectedStudent(null);
        }}
        onConfirm={handleDelete}
      />
    </>
  );
}
