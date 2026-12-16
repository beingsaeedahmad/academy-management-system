"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Banknote, CalendarDays, User, X } from "lucide-react";

interface Props {
  open: boolean;
  loading?: boolean;
  studentName: string;
  month: string;
  amount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export default function FeeUnpaidConfirmationModal({
  open,
  loading = false,
  studentName,
  month,
  amount,
  onClose,
  onConfirm,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mark-fee-unpaid-title"
            aria-describedby="mark-fee-unpaid-description"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700 bg-[#0f172a] shadow-2xl shadow-rose-950/30"
          >
            <div className="flex items-center justify-between border-b border-slate-800 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10 ring-1 ring-amber-500/20">
                  <AlertTriangle size={28} className="text-amber-400" />
                </div>
                <div>
                  <h2
                    id="mark-fee-unpaid-title"
                    className="text-2xl font-bold text-white"
                  >
                    Mark Fee as Unpaid?
                  </h2>
                  <p className="text-sm text-slate-400">
                    Review this payment change
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                aria-label="Close confirmation"
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <p
                id="mark-fee-unpaid-description"
                className="text-sm leading-6 text-slate-300"
              >
                This will clear the recorded payment and payment date. The fee
                will return to pending or overdue status based on its due date.
              </p>

              <div className="divide-y divide-slate-800 rounded-2xl border border-slate-700 bg-slate-900">
                <DetailRow
                  icon={<User size={18} />}
                  label="Student"
                  value={studentName}
                />
                <DetailRow
                  icon={<CalendarDays size={18} />}
                  label="Fee Month"
                  value={month}
                />
                <DetailRow
                  icon={<Banknote size={18} />}
                  label="Recorded Amount"
                  value={`Rs. ${amount.toLocaleString()}`}
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 p-6 sm:flex-row">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 py-3.5 font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="flex-1 rounded-xl bg-rose-600 py-3.5 font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating..." : "Confirm Mark Unpaid"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3 text-sm text-slate-400">
        {icon}
        {label}
      </div>
      <span className="text-right text-sm font-medium text-white">{value}</span>
    </div>
  );
}
