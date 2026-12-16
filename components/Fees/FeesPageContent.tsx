"use client";

import Link from "next/link";
import {
  Wallet,
  RefreshCw,
  Download,
  CalendarCheck,
  ArrowLeft,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

import FeesSummaryCards from "./FeesSummaryCards";
import FeesToolbar from "./FeesToolbar";
import FeesTable from "./FeesTable";
import useFees from "./useFees";
import { formatShortDate } from "./feesUtils";

export default function FeesPageContent() {
  const searchParams = useSearchParams();
  const selectedStudentId = searchParams.get("studentId");

  const {
    fees,
    allFees,
    loading,
    summary,
    availableClasses,
    search,
    setSearch,
    selectedClass,
    setSelectedClass,
    filter,
    setFilter,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    updatePayment,
    markUnpaid,
    reload,
  } = useFees(selectedStudentId);

  const monthLabel = new Date(
    selectedYear,
    selectedMonth - 1
  ).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const focusedStudent =
    selectedStudentId && allFees.length > 0 ? allFees[0] : null;

  const handleRefresh = async () => {
    await reload();
  };

  const handleMonthChange = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const handleExport = () => {
    const rows = fees.map((fee) => ({
      Roll: fee.rollNo,
      "Admission No": fee.admissionNo ?? "",
      Student: fee.name,
      Class: fee.className,
      "Admission Date": formatShortDate(fee.admissionDate),
      Month: fee.month,
      Year: fee.year,
      "Due Date": formatShortDate(fee.dueDate),
      "Payment Date": fee.paymentDate
        ? formatShortDate(fee.paymentDate)
        : "",
      "Total Fee": fee.totalFee,
      Paid: fee.paidAmount,
      Due: Math.max(fee.totalFee - fee.paidAmount, 0),
      Status: fee.status,
    }));

    if (rows.length === 0) {
      return;
    }

    const headers = Object.keys(rows[0]);

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((header) => {
            const value = row[header as keyof typeof row];
            return `"${String(value).replace(/"/g, '""')}"`;
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `fees-${selectedYear}-${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="text-white">
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-400/20">
              <Wallet size={21} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Fee Management
              </h1>
              <p className="mt-0.5 text-sm text-slate-400">
                Track paid, pending, and defaulter fees from each student&apos;s
                admission date onward
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/[0.16] hover:bg-slate-900 hover:text-white"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/12 px-4 py-2.5 text-sm font-medium text-blue-300 transition hover:bg-blue-500/20"
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Focused Student Admission Banner */}
        {focusedStudent && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.07] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <CalendarCheck size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {focusedStudent.name} ({focusedStudent.rollNo})
                </p>
                <p className="text-xs text-slate-300">
                  Date of Admission:{" "}
                  <span className="font-semibold text-cyan-300">
                    {formatShortDate(focusedStudent.admissionDate)}
                  </span>{" "}
                  · Showing eligible fee months from admission onward
                </p>
              </div>
            </div>

            <Link
              href="/fees"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
            >
              <ArrowLeft size={13} />
              All Students
            </Link>
          </div>
        )}

        {/* Interactive Summary Cards */}
        <FeesSummaryCards
          summary={summary}
          loading={loading}
          monthLabel={monthLabel}
          filter={filter}
          setFilter={setFilter}
        />

        {/* Toolbar & Paid/Pending/Defaulter Section Tabs */}
        <FeesToolbar
          search={search}
          setSearch={setSearch}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          availableClasses={availableClasses}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onMonthChange={handleMonthChange}
          filter={filter}
          setFilter={setFilter}
          summary={summary}
        />

        {/* Fees Table */}
        <FeesTable
          fees={fees}
          loading={loading}
          filter={filter}
          monthLabel={monthLabel}
          onPayment={updatePayment}
          onMarkUnpaid={markUnpaid}
        />
      </div>
    </div>
  );
}
