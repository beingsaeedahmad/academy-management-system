"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";

import FeesRow from "./FeesRow";
import FeeConfirmationModal from "./FeeConfirmationModal";
import FeeUnpaidConfirmationModal from "./FeeUnpaidConfirmationModal";
import { FeeFilterType, StudentFee } from "./feesTypes";

interface Props {
  fees: StudentFee[];
  loading?: boolean;
  filter: FeeFilterType;
  monthLabel: string;
  onPayment: (
    id: string,
    amount: number,
    paymentDate: string
  ) => void | Promise<void>;
  onMarkUnpaid: (id: string) => void | Promise<void>;
}

const headers = [
  "Class",
  "Adm. Date",
  "Fee Month",
  "Due Date",
  "Paid On",
  "Fee",
  "Paid",
  "Due",
  "Status",
  "Action",
];

const filterLabels: Record<FeeFilterType, string> = {
  all: "All Fee Records",
  paid: "Paid Students",
  pending: "Pending Fee Students",
  defaulters: "Fee Defaulter Students",
};

export default function FeesTable({
  fees,
  loading = false,
  filter,
  monthLabel,
  onPayment,
  onMarkUnpaid,
}: Props) {
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [selectedFeeToMarkUnpaid, setSelectedFeeToMarkUnpaid] =
    useState<StudentFee | null>(null);
  const [remainingAmount, setRemainingAmount] = useState(0);
  const [paymentDate, setPaymentDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [undoing, setUndoing] = useState(false);

  const monthName = selectedFee
    ? new Date(selectedFee.year, selectedFee.month - 1).toLocaleString(
        "default",
        {
          month: "long",
          year: "numeric",
        }
      )
    : "";

  const unpaidMonthName = selectedFeeToMarkUnpaid
    ? new Date(
        selectedFeeToMarkUnpaid.year,
        selectedFeeToMarkUnpaid.month - 1
      ).toLocaleString("default", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/80 to-slate-950/95 shadow-[0_14px_40px_rgba(2,6,23,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-white">
              {filterLabels[filter]}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {monthLabel} · Only includes months on or after each student&apos;s
              admission date
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-900/80 px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-300">
            <span>{fees.length}</span>
            <span className="text-slate-500">
              {fees.length === 1 ? "Record" : "Records"}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1260px] table-fixed">
            <thead>
              <tr className="border-b border-white/[0.06] bg-slate-900/70">
                <th className="w-24 px-4 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Roll No
                </th>
                <th className="w-60 px-3 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Student
                </th>

                {headers.map((item) => (
                  <th
                    key={item}
                    className="px-2 py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"
                  >
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={12} className="px-4 py-4">
                      <div className="h-8 w-full rounded-lg bg-slate-800/60" />
                    </td>
                  </tr>
                ))
              ) : fees.length > 0 ? (
                fees.map((fee) => (
                  <FeesRow
                    key={fee.id}
                    fee={fee}
                    onMarkUnpaid={setSelectedFeeToMarkUnpaid}
                    onCollect={(targetFee, amount) => {
                      setSelectedFee(targetFee);
                      setRemainingAmount(amount);
                      const today = new Date();
                      const localDate = new Date(
                        today.getTime() - today.getTimezoneOffset() * 60_000
                      )
                        .toISOString()
                        .slice(0, 10);
                      setPaymentDate(localDate);
                    }}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={12} className="py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-slate-900 text-slate-500">
                        <Wallet size={20} />
                      </div>

                      <p className="text-sm font-semibold text-slate-200">
                        No {filter === "all" ? "fee records" : filter} found for{" "}
                        {monthLabel}
                      </p>

                      <p className="mt-1 max-w-md text-xs text-slate-500">
                        {filter === "defaulters"
                          ? "Great news — there are no overdue fee defaulters for this selection."
                          : filter === "pending"
                          ? "All eligible students have settled their fees for this selection."
                          : filter === "paid"
                          ? "No paid fee records match this filter yet."
                          : "Students admitted after this month are automatically excluded from prior months."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FeeConfirmationModal
        open={selectedFee !== null}
        loading={submitting}
        studentName={selectedFee?.name ?? ""}
        month={monthName}
        amount={remainingAmount}
        paymentDate={paymentDate}
        onPaymentDateChange={setPaymentDate}
        onClose={() => {
          if (submitting) return;
          setSelectedFee(null);
          setRemainingAmount(0);
          setPaymentDate("");
        }}
        onConfirm={async () => {
          if (!selectedFee || !paymentDate) return;
          setSubmitting(true);

          try {
            await onPayment(selectedFee.id, remainingAmount, paymentDate);
            setSelectedFee(null);
            setRemainingAmount(0);
            setPaymentDate("");
          } finally {
            setSubmitting(false);
          }
        }}
      />

      <FeeUnpaidConfirmationModal
        open={selectedFeeToMarkUnpaid !== null}
        loading={undoing}
        studentName={selectedFeeToMarkUnpaid?.name ?? ""}
        month={unpaidMonthName}
        amount={selectedFeeToMarkUnpaid?.paidAmount ?? 0}
        onClose={() => {
          if (!undoing) {
            setSelectedFeeToMarkUnpaid(null);
          }
        }}
        onConfirm={async () => {
          if (!selectedFeeToMarkUnpaid) return;
          setUndoing(true);
          try {
            await onMarkUnpaid(selectedFeeToMarkUnpaid.id);
            setSelectedFeeToMarkUnpaid(null);
          } finally {
            setUndoing(false);
          }
        }}
      />
    </>
  );
}
