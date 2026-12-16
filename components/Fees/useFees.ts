"use client";

import { useEffect, useMemo, useState } from "react";

import { FeeFilterType, StudentFee } from "./feesTypes";
import {
  calculateFeesSummary,
  calculateRemaining,
  isMonthOnOrAfterAdmission,
} from "./feesUtils";
import {
  getFees,
  markFeeUnpaid,
  updateFeePayment,
  type FeeWithStudent,
} from "@/actions/feeActions";

async function fetchMappedFees(
  month: number,
  year: number,
  studentId?: string | null
): Promise<StudentFee[]> {
  const feeData = await getFees(month, year, studentId);

  return feeData
    .filter((fee: FeeWithStudent) =>
      isMonthOnOrAfterAdmission(
        fee.student.admissionDate,
        fee.month,
        fee.year
      )
    )
    .map((fee: FeeWithStudent) => ({
      id: fee.id,
      studentId: fee.student.id,
      admissionNo: fee.student.admissionNo,
      rollNo: fee.student.rollNumber,
      name: fee.student.name,
      className: fee.student.className,
      admissionDate: fee.student.admissionDate.toISOString(),
      month: fee.month,
      year: fee.year,
      totalFee: fee.totalFee,
      paidAmount: fee.paidAmount,
      dueDate: fee.dueDate.toISOString(),
      paymentDate: fee.paymentDate ? fee.paymentDate.toISOString() : null,
      status: fee.status as "Paid" | "Pending" | "Overdue",
    }));
}

export default function useFees(selectedStudentId?: string | null) {
  const today = new Date();

  const [fees, setFees] = useState<StudentFee[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [filter, setFilter] = useState<FeeFilterType>("all");

  const loadFees = async (month: number, year: number) => {
    setLoading(true);
    try {
      const data = await fetchMappedFees(month, year, selectedStudentId);
      setFees(data);
    } catch (error) {
      console.error("LOAD FEES ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    fetchMappedFees(selectedMonth, selectedYear, selectedStudentId)
      .then((data) => {
        if (active) {
          setFees(data);
        }
      })
      .catch((error) => {
        console.error("LOAD FEES ERROR:", error);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedMonth, selectedYear, selectedStudentId]);

  const availableClasses = useMemo(() => {
    const classes = Array.from(
      new Set(fees.map((item) => item.className).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    return classes;
  }, [fees]);

  // Base search + class filter (used to compute Paid/Pending/Defaulter summary cards accurately)
  const scopedFees = useMemo(() => {
    const query = search.trim().toLowerCase();

    return fees.filter((item) => {
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.rollNo.toLowerCase().includes(query) ||
        (item.admissionNo?.toLowerCase().includes(query) ?? false);

      const matchClass =
        selectedClass === "All" || item.className === selectedClass;

      return matchSearch && matchClass;
    });
  }, [fees, search, selectedClass]);

  const summary = useMemo(() => calculateFeesSummary(scopedFees), [scopedFees]);

  const filteredFees = useMemo(() => {
    return scopedFees.filter((item) => {
      const remaining = calculateRemaining(item.totalFee, item.paidAmount);

      if (filter === "paid") {
        return remaining <= 0 || item.status === "Paid";
      }
      if (filter === "pending") {
        return remaining > 0;
      }
      if (filter === "defaulters") {
        return remaining > 0 && item.status === "Overdue";
      }
      return true;
    });
  }, [scopedFees, filter]);

  async function updatePayment(
    id: string,
    amount: number,
    paymentDate: string
  ) {
    try {
      await updateFeePayment(id, amount, paymentDate);
      await loadFees(selectedMonth, selectedYear);
    } catch (error) {
      console.error("UPDATE PAYMENT ERROR:", error);
    }
  }

  async function markUnpaid(id: string) {
    try {
      await markFeeUnpaid(id);
      await loadFees(selectedMonth, selectedYear);
    } catch (error) {
      console.error("MARK FEE UNPAID ERROR:", error);
    }
  }

  return {
    fees: filteredFees,
    allFees: scopedFees,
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
    reload: () => loadFees(selectedMonth, selectedYear),
  };
}
