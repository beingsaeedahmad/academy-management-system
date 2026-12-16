"use server";

import { prisma } from "@/lib/prisma";
import type { Fee, Student } from "@prisma/client";
import { unstable_noStore as noStore } from "next/cache";

export type FeeWithStudent = Fee & {
  student: Student;
};

function isMonthOnOrAfterAdmission(
  admissionDate: Date,
  month: number,
  year: number
): boolean {
  const adm = new Date(admissionDate);
  const admYear = adm.getFullYear();
  const admMonth = adm.getMonth() + 1;

  return year > admYear || (year === admYear && month >= admMonth);
}

function computeFeeDueDate(
  admissionDate: Date,
  month: number,
  year: number
): Date {
  const adm = new Date(admissionDate);
  const admYear = adm.getFullYear();
  const admMonth = adm.getMonth() + 1;

  if (year === admYear && month === admMonth) {
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const dueDay = Math.min(Math.max(10, adm.getDate() + 7), lastDayOfMonth);
    return new Date(year, month - 1, dueDay);
  }

  return new Date(year, month - 1, 10);
}

function resolveFeeStatus(
  totalFee: number,
  paidAmount: number,
  dueDate: Date
): "Paid" | "Pending" | "Overdue" {
  if (paidAmount >= totalFee) {
    return "Paid";
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const dueDay = new Date(dueDate);
  dueDay.setHours(0, 0, 0, 0);

  if (dueDay < startOfToday) {
    return "Overdue";
  }

  return "Pending";
}

async function ensureEligibleMonthFees(month: number, year: number) {
  const students = await prisma.student.findMany({
    select: {
      id: true,
      monthlyFees: true,
      admissionDate: true,
    },
  });

  const existingFees: {
    id: string;
    studentId: string;
    paidAmount: number;
  }[] = await prisma.fee.findMany({
    where: {
      month,
      year,
    },
    select: {
      id: true,
      studentId: true,
      paidAmount: true,
    },
  });

  const existingByStudent = new Map(
    existingFees.map((f) => [f.studentId, f])
  );

  for (const student of students) {
    const eligible = isMonthOnOrAfterAdmission(
      student.admissionDate,
      month,
      year
    );
    const existing = existingByStudent.get(student.id);

    if (!eligible) {
      // Remove phantom unpaid fee records from months before student's admission
      if (existing && existing.paidAmount === 0) {
        await prisma.fee.delete({ where: { id: existing.id } });
      }
      continue;
    }

    if (!existing) {
      const dueDate = computeFeeDueDate(student.admissionDate, month, year);
      const status = resolveFeeStatus(student.monthlyFees, 0, dueDate);

      await prisma.fee.create({
        data: {
          studentId: student.id,
          month,
          year,
          totalFee: student.monthlyFees,
          paidAmount: 0,
          dueDate,
          paymentDate: null,
          remarks: null,
          status,
        },
      });
    }
  }
}

// ================= GET FEES =================

export async function getFees(
  month?: number,
  year?: number,
  studentId?: string | null
): Promise<FeeWithStudent[]> {
  try {
    noStore();

    const today = new Date();

    const selectedMonth = month ?? today.getMonth() + 1;
    const selectedYear = year ?? today.getFullYear();

    await ensureEligibleMonthFees(selectedMonth, selectedYear);

    const fees: FeeWithStudent[] = await prisma.fee.findMany({
      where: {
        month: selectedMonth,
        year: selectedYear,
        ...(studentId ? { studentId } : {}),
      },
      include: {
        student: true,
      },
      orderBy: {
        student: {
          rollNumber: "asc",
        },
      },
    });

    const eligibleFees = fees
      .filter((fee: FeeWithStudent) =>
        isMonthOnOrAfterAdmission(
          fee.student.admissionDate,
          fee.month,
          fee.year
        )
      )
      .map((fee: FeeWithStudent) => ({
        ...fee,
        status: resolveFeeStatus(fee.totalFee, fee.paidAmount, fee.dueDate),
      }));

    // If specific student was requested and selected month has no record
    // (e.g. viewing a month prior to their admission), return their valid fee history.
    if (studentId && eligibleFees.length === 0) {
      const history: FeeWithStudent[] = await prisma.fee.findMany({
        where: {
          studentId,
        },
        include: {
          student: true,
        },
        orderBy: [{ year: "desc" }, { month: "desc" }],
      });

      return history
        .filter((fee: FeeWithStudent) =>
          isMonthOnOrAfterAdmission(
            fee.student.admissionDate,
            fee.month,
            fee.year
          )
        )
        .map((fee: FeeWithStudent) => ({
          ...fee,
          status: resolveFeeStatus(fee.totalFee, fee.paidAmount, fee.dueDate),
        }));
    }

    return eligibleFees;
  } catch (error) {
    console.error("GET FEES ERROR:", error);
    throw error;
  }
}

// ================= GET FEE STATS =================

export async function getFeeStats(month?: number, year?: number) {
  try {
    noStore();

    const today = new Date();
    const currentMonth = month ?? today.getMonth() + 1;
    const currentYear = year ?? today.getFullYear();

    await ensureEligibleMonthFees(currentMonth, currentYear);

    const fees = await prisma.fee.findMany({
      where: {
        month: currentMonth,
        year: currentYear,
      },
      include: {
        student: {
          select: {
            admissionDate: true,
          },
        },
      },
    });

    let totalFees = 0;
    let paidFees = 0;
    let pendingFees = 0;
    let feeDefaulters = 0;

    for (const fee of fees) {
      if (
        !isMonthOnOrAfterAdmission(
          fee.student.admissionDate,
          fee.month,
          fee.year
        )
      ) {
        continue;
      }

      const totalFee = Number(fee.totalFee ?? 0);
      const paidAmount = Number(fee.paidAmount ?? 0);
      const pendingAmount = Math.max(totalFee - paidAmount, 0);
      const status = resolveFeeStatus(totalFee, paidAmount, fee.dueDate);

      totalFees += totalFee;
      paidFees += Math.min(paidAmount, totalFee);
      pendingFees += pendingAmount;

      if (status === "Overdue") {
        feeDefaulters++;
      }
    }

    return {
      totalFees,
      paidFees,
      pendingFees,
      feeDefaulters,
      month: currentMonth,
      year: currentYear,
    };
  } catch (error) {
    console.error("GET FEE STATS ERROR:", error);
    throw error;
  }
}

// ================= GENERATE MONTHLY FEES =================

export async function generateMonthlyFees(month: number, year: number) {
  try {
    noStore();
    await ensureEligibleMonthFees(month, year);

    return {
      success: true,
    };
  } catch (error) {
    console.error("GENERATE MONTHLY FEES ERROR:", error);
    throw error;
  }
}

// ================= CREATE FEE =================

export async function createFee(studentId: string, amount: number) {
  try {
    noStore();

    const today = new Date();

    return await prisma.fee.create({
      data: {
        studentId,
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        totalFee: amount,
        paidAmount: 0,
        dueDate: new Date(today.getFullYear(), today.getMonth(), 10),
        paymentDate: null,
        remarks: null,
        status: "Pending",
      },
    });
  } catch (error) {
    console.error("CREATE FEE ERROR:", error);
    throw error;
  }
}

// ================= UPDATE PAYMENT =================

export async function updateFeePayment(
  id: string,
  amount: number,
  paymentDate: string
) {
  try {
    noStore();

    const parsedPaymentDate = new Date(`${paymentDate}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ||
      Number.isNaN(parsedPaymentDate.getTime()) ||
      parsedPaymentDate.toISOString().slice(0, 10) !== paymentDate
    ) {
      throw new Error("Invalid payment date");
    }

    const fee = await prisma.fee.findUnique({
      where: {
        id,
      },
    });

    if (!fee) {
      throw new Error("Fee record not found");
    }

    if (amount < 0) {
      throw new Error("Payment amount cannot be negative");
    }

    const paidAmount = Math.min(fee.paidAmount + amount, fee.totalFee);
    const status = resolveFeeStatus(fee.totalFee, paidAmount, fee.dueDate);

    return await prisma.fee.update({
      where: {
        id,
      },
      data: {
        paidAmount,
        status,
        paymentDate:
          status === "Paid" ? parsedPaymentDate : fee.paymentDate,
      },
    });
  } catch (error) {
    console.error("UPDATE FEE PAYMENT ERROR:", error);
    throw error;
  }
}

export async function markFeeUnpaid(id: string) {
  try {
    noStore();

    const fee = await prisma.fee.findUnique({
      where: {
        id,
      },
    });

    if (!fee) {
      throw new Error("Fee record not found");
    }

    if (fee.paidAmount <= 0 || fee.paidAmount < fee.totalFee) {
      throw new Error("Only fully paid fees can be marked unpaid");
    }

    return await prisma.fee.update({
      where: {
        id,
      },
      data: {
        paidAmount: 0,
        paymentDate: null,
        status: resolveFeeStatus(fee.totalFee, 0, fee.dueDate),
      },
    });
  } catch (error) {
    console.error("MARK FEE UNPAID ERROR:", error);
    throw error;
  }
}

// ================= DELETE FEE =================

export async function deleteFee(id: string) {
  try {
    noStore();

    return await prisma.fee.delete({
      where: {
        id,
      },
    });
  } catch (error) {
    console.error("DELETE FEE ERROR:", error);
    throw error;
  }
}
