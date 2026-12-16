import Link from "next/link";
import FeeStatusBadge from "./FeeStatusBadge";
import { StudentFee } from "./feesTypes";
import {
  calculateRemaining,
  formatCurrency,
  formatShortDate,
} from "./feesUtils";

interface Props {
  fee: StudentFee;
  onCollect: (fee: StudentFee, amount: number) => void;
  onMarkUnpaid: (fee: StudentFee) => void;
}

export default function FeesRow({ fee, onCollect, onMarkUnpaid }: Props) {
  const remaining = calculateRemaining(fee.totalFee, fee.paidAmount);
  const isPaid = fee.status === "Paid" && fee.paidAmount > 0;

  const monthName = new Date(fee.year, fee.month - 1).toLocaleString(
    "default",
    {
      month: "short",
      year: "numeric",
    }
  );

  const admissionDate = formatShortDate(fee.admissionDate);
  const dueDate = formatShortDate(fee.dueDate);
  const paymentDate = fee.paymentDate ? formatShortDate(fee.paymentDate) : "—";

  return (
    <tr className="border-b border-white/[0.05] bg-slate-950/40 transition-colors hover:bg-slate-900/70">
      {/* Roll */}
      <td className="w-24 whitespace-nowrap px-4 py-4 text-xs font-semibold tabular-nums text-slate-300">
        {fee.rollNo}
      </td>

      {/* Student */}
      <td className="w-60 px-3 py-4">
        <Link
          href={`/students/${fee.studentId}`}
          className="group flex items-center gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/90 to-cyan-500/90 text-sm font-bold text-white ring-1 ring-inset ring-white/15">
            {fee.name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-cyan-300">
              {fee.name}
            </p>
            <p className="text-[11px] text-slate-500">
              {fee.admissionNo ?? fee.rollNo}
            </p>
          </div>
        </Link>
      </td>

      {/* Class */}
      <td className="px-2 py-4 text-center text-xs font-medium text-slate-300">
        <span className="inline-flex rounded-lg border border-white/[0.06] bg-slate-900/80 px-2.5 py-1">
          {fee.className}
        </span>
      </td>

      {/* Admission Date */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-xs tabular-nums text-cyan-300/90">
        {admissionDate}
      </td>

      {/* Month */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-xs font-medium text-slate-300">
        {monthName}
      </td>

      {/* Due Date */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-xs tabular-nums text-slate-400">
        {dueDate}
      </td>

      {/* Payment Date */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-xs tabular-nums text-slate-400">
        {paymentDate}
      </td>

      {/* Total Fee */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-sm font-semibold tabular-nums text-white">
        {formatCurrency(fee.totalFee)}
      </td>

      {/* Paid */}
      <td className="whitespace-nowrap px-2 py-4 text-center text-sm font-semibold tabular-nums text-emerald-400">
        {formatCurrency(fee.paidAmount)}
      </td>

      {/* Due */}
      <td
        className={`whitespace-nowrap px-2 py-4 text-center text-sm font-semibold tabular-nums ${
          remaining > 0 ? "text-rose-400" : "text-slate-500"
        }`}
      >
        {formatCurrency(remaining)}
      </td>

      {/* Status */}
      <td className="px-2 py-4 text-center">
        <FeeStatusBadge status={fee.status} />
      </td>

      {/* Action */}
      <td className="px-3 py-4 text-center">
        <button
          type="button"
          onClick={() => {
            if (isPaid) {
              onMarkUnpaid(fee);
            } else if (remaining > 0) {
              onCollect(fee, remaining);
            }
          }}
          disabled={!isPaid && remaining <= 0}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
            isPaid
              ? "border border-amber-500/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
              : remaining > 0
                ? "bg-blue-600 text-white shadow-[0_4px_14px_rgba(37,99,235,0.35)] hover:bg-blue-500"
                : "cursor-not-allowed border border-white/[0.06] bg-slate-900/60 text-slate-500"
          }`}
        >
          {isPaid ? "Unpaid" : remaining > 0 ? "Collect" : "Settled"}
        </button>
      </td>
    </tr>
  );
}
