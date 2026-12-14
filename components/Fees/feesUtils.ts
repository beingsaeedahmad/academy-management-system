import {
  FeeStatus,
  StudentFee,
  FeesSummary,
} from "./feesTypes";

export function calculateRemaining(total: number, paid: number) {
  return Math.max(total - paid, 0);
}

export function isMonthOnOrAfterAdmission(
  admissionDate: Date | string,
  month: number,
  year: number
): boolean {
  const adm = new Date(admissionDate);
  if (Number.isNaN(adm.getTime())) return true;
  const admYear = adm.getFullYear();
  const admMonth = adm.getMonth() + 1;
  return year > admYear || (year === admYear && month >= admMonth);
}

export function getFeeStatus(
  total: number,
  paid: number,
  dueDate: string
): FeeStatus {
  const remaining = calculateRemaining(total, paid);

  if (remaining <= 0) {
    return "Paid";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  if (due < today) {
    return "Overdue";
  }

  return "Pending";
}

export function calculateFeesSummary(fees: StudentFee[]): FeesSummary {
  return fees.reduce<FeesSummary>(
    (acc, item) => {
      const total = Number(item.totalFee ?? 0);
      const paid = Math.min(Number(item.paidAmount ?? 0), total);
      const remaining = calculateRemaining(total, paid);

      acc.totalFees += total;
      acc.paidFees += paid;
      acc.totalCount += 1;

      if (remaining <= 0) {
        acc.paidCount += 1;
      } else {
        acc.pendingFees += remaining;
        acc.pendingCount += 1;

        if (item.status === "Overdue") {
          acc.overdueFees += remaining;
          acc.defaulterCount += 1;
        }
      }

      return acc;
    },
    {
      totalFees: 0,
      paidFees: 0,
      pendingFees: 0,
      overdueFees: 0,
      totalCount: 0,
      paidCount: 0,
      pendingCount: 0,
      defaulterCount: 0,
    }
  );
}

export function formatCurrency(amount: number) {
  return `Rs. ${Math.round(amount).toLocaleString()}`;
}

export function formatShortDate(value: string | Date | null | undefined) {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
