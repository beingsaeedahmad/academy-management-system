"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  UserPlus,
  Download,
  Printer,
  X,
} from "lucide-react";

import { Student } from "@/types";
import { getStudentById, getStudents } from "@/actions/studentActions";

import StudentCard from "./StudentCard";
import StudentTable from "./StudentTable";
import StudentProfile from "./StudentProfile";
import {
  filterStudentsByType,
  StudentFilterType,
} from "./studentFilters";

const filterLabels: Record<StudentFilterType, string> = {
  all: "All Students",
  active: "Active Students",
  new: "New Admissions (This Month)",
  defaulters: "Fee Defaulter Students",
};

export default function StudentsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StudentFilterType>("all");

  async function reloadStudents() {
    try {
      const data = await getStudents();
      setStudents(
        (data as Student[]).sort((a, b) => a.name.localeCompare(b.name))
      );
    } catch (error) {
      console.error("STUDENTS LOAD ERROR:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    getStudents()
      .then((data) => {
        if (!active) return;
        setStudents(
          (data as Student[]).sort((a, b) => a.name.localeCompare(b.name))
        );
      })
      .catch((error) => {
        console.error("STUDENTS LOAD ERROR:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleAdded = () => {
      reloadStudents();
    };
    window.addEventListener("student-added", handleAdded);

    return () => {
      active = false;
      window.removeEventListener("student-added", handleAdded);
    };
  }, []);

  function openProfile(student: Student) {
    setSelectedStudent(student);
    setProfileOpen(true);
  }

  function closeProfile() {
    setProfileOpen(false);
    setSelectedStudent(null);

    if (searchParams.get("studentId")) {
      router.replace("/students");
    }
  }

  useEffect(() => {
    const studentId = searchParams.get("studentId");

    if (studentId === null) return;

    let mounted = true;

    async function loadStudent(id: string) {
      try {
        const student = await getStudentById(id);

        if (!mounted) return;

        if (student) {
          setSelectedStudent(student as Student);
          setProfileOpen(true);
        }
      } catch (error) {
        console.error("Failed to load student:", error);
      }
    }

    loadStudent(studentId);

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  if (profileOpen && selectedStudent) {
    return (
      <StudentProfile
        student={selectedStudent}
        onClose={closeProfile}
      />
    );
  }

  function handleExport() {
    const rowsToExport = filterStudentsByType(students, filter);
    if (!rowsToExport.length) return;

    const headers = [
      "Admission No",
      "Roll Number",
      "Name",
      "Father Name",
      "Class",
      "Phone",
      "Admission Date",
      "Status",
      "Monthly Fees",
    ];

    const csv = [
      headers.join(","),
      ...rowsToExport.map((student) =>
        [
          student.admissionNo,
          student.rollNumber,
          student.name,
          student.fatherName,
          student.className,
          student.phone,
          new Date(student.admissionDate).toLocaleDateString("en-GB"),
          student.status,
          student.monthlyFees,
        ]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `students-${filter}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Students
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage all academy students and click any card below to filter
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <Download size={16} />
            Export
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <Printer size={16} />
            Print
          </button>

          <button
            type="button"
            onClick={() => router.push("/admissions")}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <UserPlus size={16} />
            Add Student
          </button>
        </div>
      </div>

      {/* Statistics Cards (Click to filter) */}
      <StudentCard
        students={students}
        loading={loading}
        filter={filter}
        setFilter={setFilter}
      />

      {/* Search & Active Card Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name, Admission No, Roll No, Class or Phone..."
            className="h-12 w-full rounded-2xl border border-white/[0.08] bg-slate-900/80 pl-11 pr-10 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500/60"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {filter !== "all" && (
          <div className="flex items-center gap-2 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-2.5 text-xs font-medium text-cyan-200">
            <span>Showing: {filterLabels[filter]}</span>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="rounded-md bg-cyan-500/20 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-cyan-500/30"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Students Table */}
      <StudentTable
        students={students}
        onStudentsChanged={reloadStudents}
        search={search}
        filter={filter}
        onView={openProfile}
      />
    </div>
  );
}
