import { FeeStatus } from "./feesTypes";

interface Props {
  status: FeeStatus;
}

export default function FeeStatusBadge({ status }: Props) {
  const styles: Record<FeeStatus, { badge: string; dot: string; label: string }> = {
    Paid: {
      badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
      dot: "bg-emerald-400",
      label: "Paid",
    },
    Pending: {
      badge: "border-amber-500/25 bg-amber-500/10 text-amber-300",
      dot: "bg-amber-400",
      label: "Pending",
    },
    Overdue: {
      badge: "border-rose-500/25 bg-rose-500/10 text-rose-300",
      dot: "bg-rose-400",
      label: "Defaulter",
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${current.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {current.label}
    </span>
  );
}
