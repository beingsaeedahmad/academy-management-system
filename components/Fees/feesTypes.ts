export type FeeStatus = "Paid" | "Pending" | "Overdue";

export type FeeFilterType = "all" | "paid" | "pending" | "defaulters";

export interface StudentFee {
  id: string;
  studentId: string;

  admissionNo?: string;
  rollNo: string;

  name: string;

  className: string;

  admissionDate: string;

  month: number;

  year: number;

  totalFee: number;

  paidAmount: number;

  dueDate: string;

  paymentDate?: string | null;

  status: FeeStatus;
}

export interface FeesSummary {
  totalFees: number;
  paidFees: number;
  pendingFees: number;
  overdueFees: number;
  totalCount: number;
  paidCount: number;
  pendingCount: number;
  defaulterCount: number;
}
