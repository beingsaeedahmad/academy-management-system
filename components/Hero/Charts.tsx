"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { GraduationCap, TrendingUp, Wallet } from "lucide-react";

import Card from "../UI/Card";
import {
  getDashboardChartsData,
  type DashboardChartsData,
} from "@/actions/dashboardActions";

type RightTab = "revenue" | "split";

const CLASS_PALETTE = [
  "#4169e1",
  "#22a889",
  "#f3c64e",
  "#ed6672",
  "#6585ed",
  "#0ea5a5",
  "#9b8afc",
  "#ed9a50",
];

function ClassPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: {
    payload: {
      className: string;
      students: number;
      monthlyFeeTotal: number;
      share: number;
      color: string;
    };
  }[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(2,6,23,0.8)] backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-200">
          Class {item.className}
        </p>
      </div>
      <p className="mt-1 text-sm font-bold tabular-nums text-white">
        {item.students} {item.students === 1 ? "Student" : "Students"}{" "}
        <span className="text-xs font-medium text-cyan-300">
          ({item.share}%)
        </span>
      </p>
      <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
        Monthly Billing: Rs. {item.monthlyFeeTotal.toLocaleString()}
      </p>
    </div>
  );
}

function AdmissionsTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(2,6,23,0.8)] backdrop-blur-md">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold tabular-nums text-blue-300">
        {payload[0].value.toLocaleString()} new{" "}
        {payload[0].value === 1 ? "student" : "students"}
      </p>
    </div>
  );
}

function RevenueTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: {
    payload: { collected: number; pending: number; total: number };
  }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  const pct = row.total > 0 ? Math.round((row.collected / row.total) * 100) : 0;

  return (
    <div className="min-w-[185px] rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-3 shadow-[0_14px_34px_rgba(2,6,23,0.8)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </p>
        <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
          {pct}% rate
        </span>
      </div>
      <div className="mt-2 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Collected
          </span>
          <span className="font-semibold tabular-nums text-blue-300">
            Rs. {row.collected.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Pending
          </span>
          <span className="font-semibold tabular-nums text-rose-300">
            Rs. {row.pending.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-[270px] animate-pulse items-center justify-center gap-6 px-4">
      <div className="h-44 w-44 shrink-0 rounded-full border-[18px] border-slate-800/80" />
      <div className="hidden flex-1 space-y-3 sm:block">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-8 rounded-xl bg-slate-800/70" />
        ))}
      </div>
    </div>
  );
}

export default function Charts() {
  const [chartData, setChartData] = useState<DashboardChartsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rightTab, setRightTab] = useState<RightTab>("revenue");
  const [hoveredClass, setHoveredClass] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getDashboardChartsData()
      .then((res) => {
        if (active) setChartData(res);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const classStats = useMemo(() => {
    const raw = chartData?.classDistribution ?? [];
    const totalStudents = raw.reduce((sum, item) => sum + item.students, 0);
    const totalBilling = raw.reduce(
      (sum, item) => sum + item.monthlyFeeTotal,
      0
    );

    const topItems = raw.slice(0, 5);
    const rest = raw.slice(5);
    const merged =
      rest.length > 0
        ? [
            ...topItems,
            {
              className: `Others (${rest.length})`,
              students: rest.reduce((s, r) => s + r.students, 0),
              monthlyFeeTotal: rest.reduce((s, r) => s + r.monthlyFeeTotal, 0),
            },
          ]
        : topItems;

    const slices = merged.map((item, idx) => ({
      ...item,
      share:
        totalStudents > 0
          ? Math.round((item.students / totalStudents) * 100)
          : 0,
      color: CLASS_PALETTE[idx % CLASS_PALETTE.length],
    }));

    return {
      slices,
      totalClasses: raw.length,
      totalStudents,
      totalBilling,
      topClass: raw[0] ?? null,
    };
  }, [chartData]);

  const admissionsStats = useMemo(() => {
    const monthly = chartData?.monthly ?? [];
    const total = monthly.reduce((sum, m) => sum + m.students, 0);
    const peak = monthly.reduce(
      (best, m) => (!best || m.students > best.students ? m : best),
      monthly[0] ?? null
    );
    return { monthly, total, peak };
  }, [chartData]);

  const revenueStats = useMemo(() => {
    const monthly = chartData?.monthly ?? [];
    const collected = monthly.reduce((sum, m) => sum + m.collected, 0);
    const pending = monthly.reduce((sum, m) => sum + m.pending, 0);
    const total = collected + pending;
    const rate = total > 0 ? Math.round((collected / total) * 100) : 0;
    const avgCollected =
      monthly.length > 0 ? Math.round(collected / monthly.length) : 0;

    return { monthly, collected, pending, total, rate, avgCollected };
  }, [chartData]);

  const currentMonthBreakdown = useMemo(() => {
    const split = chartData?.currentMonthFeeSplit;
    if (!split) {
      return { totalAmount: 0, rate: 0, items: [] };
    }

    const totalAmount =
      split.paidAmount + split.pendingAmount + split.overdueAmount;
    const rate =
      totalAmount > 0 ? Math.round((split.paidAmount / totalAmount) * 100) : 0;

    const items = [
      {
        label: "Collected (Paid)",
        count: split.paidCount,
        amount: split.paidAmount,
        pct:
          totalAmount > 0
            ? Math.round((split.paidAmount / totalAmount) * 100)
            : 0,
        dot: "bg-emerald-400",
        bar: "bg-gradient-to-r from-emerald-500 to-teal-400",
        text: "text-emerald-300",
      },
      {
        label: "Pending Dues",
        count: split.pendingCount,
        amount: split.pendingAmount,
        pct:
          totalAmount > 0
            ? Math.round((split.pendingAmount / totalAmount) * 100)
            : 0,
        dot: "bg-amber-400",
        bar: "bg-gradient-to-r from-amber-500 to-orange-400",
        text: "text-amber-300",
      },
      {
        label: "Defaulters (Overdue)",
        count: split.overdueCount,
        amount: split.overdueAmount,
        pct:
          totalAmount > 0
            ? Math.round((split.overdueAmount / totalAmount) * 100)
            : 0,
        dot: "bg-rose-400",
        bar: "bg-gradient-to-r from-rose-500 to-pink-500",
        text: "text-rose-300",
      },
    ];

    return { totalAmount, rate, items };
  }, [chartData]);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">
      {/* Class distribution */}
      <Card
        hover={false}
        title="Class Enrollment Share"
        subtitle={`${classStats.totalStudents} students distributed across ${classStats.totalClasses} classes`}
        icon={<GraduationCap size={19} />}
      >
        {loading ? (
          <ChartSkeleton />
        ) : classStats.slices.length === 0 ? (
            <div className="flex h-[270px] items-center justify-center text-sm text-slate-500">
              No class enrollment data available yet.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid items-center gap-5 sm:grid-cols-[0.88fr_1.12fr]">
                {/* Donut Ring */}
                <div className="relative h-[225px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={classStats.slices}
                        dataKey="students"
                        nameKey="className"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                        stroke="var(--chart-hole)"
                        strokeWidth={2}
                      >
                        {classStats.slices.map((slice) => (
                          <Cell
                            key={slice.className}
                            fill={slice.color}
                            fillOpacity={
                              hoveredClass && hoveredClass !== slice.className
                                ? 0.35
                                : 0.95
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ClassPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                      Students
                    </span>
                    <span className="mt-0.5 text-3xl font-bold tabular-nums tracking-tight text-white">
                      {classStats.totalStudents}
                    </span>
                    <span className="text-[11px] text-blue-300">
                      {classStats.totalClasses} classes
                    </span>
                  </div>
                </div>

                {/* Ranked Class Breakdown */}
                <div className="space-y-2">
                  {classStats.slices.map((item) => (
                    <div
                      key={item.className}
                      onMouseEnter={() => setHoveredClass(item.className)}
                      onMouseLeave={() => setHoveredClass(null)}
                      className="rounded-xl border border-white/[0.06] bg-slate-900/50 px-3 py-2 transition-colors hover:border-white/[0.14] hover:bg-slate-900/85"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-semibold text-slate-200">
                            {item.className.startsWith("Others")
                              ? item.className
                              : `Class ${item.className}`}
                          </span>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums text-white">
                          {item.students}{" "}
                          <span className="text-[11px] font-normal text-slate-400">
                            ({item.share}%)
                          </span>
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(item.share, 5)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
                <span className="text-slate-400">
                  Top Class:{" "}
                  <strong className="text-blue-300">
                    {classStats.topClass
                      ? `Class ${classStats.topClass.className} (${classStats.topClass.students} students)`
                      : "—"}
                  </strong>
                </span>
                <span className="tabular-nums text-slate-400">
                  Est. Monthly Fee:{" "}
                  <strong className="text-white">
                    Rs. {classStats.totalBilling.toLocaleString()}
                  </strong>
                </span>
              </div>
            </div>
          )}
      </Card>

      <Card
        hover={false}
        title="Monthly Admissions"
        subtitle={`${admissionsStats.total} new enrollments over the last 6 months`}
        icon={<TrendingUp size={19} />}
      >
        {loading ? (
          <ChartSkeleton />
        ) : (
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={225}>
              <AreaChart
                data={admissionsStats.monthly}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="admissionsGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#4169e1" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#4169e1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
                />
                <Tooltip content={<AdmissionsTooltip />} />
                <Area
                  type="monotone"
                  dataKey="students"
                  stroke="#4169e1"
                  strokeWidth={2.5}
                  fill="url(#admissionsGradient)"
                  dot={{
                    r: 3.5,
                    fill: "#4169e1",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: 5.5,
                    fill: "#4169e1",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
              <span className="text-slate-400">
                Peak month:{" "}
                <strong className="text-blue-300">
                  {admissionsStats.peak
                    ? `${admissionsStats.peak.month} (${admissionsStats.peak.students})`
                    : "—"}
                </strong>
              </span>
              <span className="tabular-nums text-slate-400">
                6-Month Enrollments:{" "}
                <strong className="text-white">
                  {admissionsStats.total.toLocaleString()}
                </strong>
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Fee collection trend and current-month breakdown */}
      <Card
        hover={false}
        title={
          rightTab === "revenue"
            ? "Revenue & Collection Trend"
            : "Current Month Breakdown"
        }
        subtitle={
          rightTab === "revenue"
            ? `Rs. ${revenueStats.collected.toLocaleString()} collected · ${revenueStats.rate}% collection rate`
            : `${currentMonthBreakdown.rate}% collected out of Rs. ${currentMonthBreakdown.totalAmount.toLocaleString()}`
        }
        icon={<Wallet size={19} />}
        action={
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-slate-950/80 p-1">
            <button
              type="button"
              onClick={() => setRightTab("revenue")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                rightTab === "revenue"
                  ? "bg-blue-500/10 text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              6-Mo Trend
            </button>
            <button
              type="button"
              onClick={() => setRightTab("split")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                rightTab === "split"
                  ? "bg-blue-500/10 text-blue-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              This Month
            </button>
          </div>
        }
      >
        {loading ? (
          <ChartSkeleton />
        ) : rightTab === "revenue" ? (
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={225}>
              <AreaChart
                data={revenueStats.monthly}
                margin={{ top: 10, right: 8, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="collectedAreaGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#4169e1" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#4169e1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="pendingAreaGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#ed6672" stopOpacity={0.24} />
                    <stop offset="100%" stopColor="#ed6672" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
                  tickFormatter={(value: number) =>
                    value >= 1000
                      ? `${Math.round(value / 1000)}k`
                      : String(value)
                  }
                />
                <Tooltip
                  cursor={{
                    stroke: "rgba(148, 163, 184, 0.25)",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  content={<RevenueTooltip />}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  stroke="#4169e1"
                  strokeWidth={2.5}
                  fill="url(#collectedAreaGrad)"
                  dot={{
                    r: 3.5,
                    fill: "#4169e1",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: 5.5,
                    fill: "#4169e1",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 2,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stroke="#ed6672"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  fill="url(#pendingAreaGrad)"
                  dot={{
                    r: 3,
                    fill: "#ed6672",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: 5,
                    fill: "#ed6672",
                    stroke: "var(--chart-hole)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Collected
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Pending Dues
                </span>
              </div>
              <span className="tabular-nums text-slate-400">
                Avg / Mo:{" "}
                <strong className="text-blue-300">
                  Rs. {revenueStats.avgCollected.toLocaleString()}
                </strong>
              </span>
            </div>
          </div>
        ) : currentMonthBreakdown.totalAmount === 0 ? (
          <div className="flex h-[270px] items-center justify-center text-sm text-slate-500">
            No fee records for the current month yet.
          </div>
        ) : (
          <div className="flex h-[270px] flex-col justify-between">
            <div className="space-y-3">
              {currentMonthBreakdown.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-slate-900/55 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      <span className="text-xs font-semibold text-white">
                        {item.label}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        {item.count} {item.count === 1 ? "student" : "students"}
                      </span>
                    </div>
                    <span className={`text-sm font-bold tabular-nums ${item.text}`}>
                      Rs. {item.amount.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.bar}`}
                        style={{ width: `${Math.max(item.pct, item.amount > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-slate-400">
                      {item.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-slate-400">
              <span>Current Month Billed</span>
              <strong className="tabular-nums text-white">
                Rs. {currentMonthBreakdown.totalAmount.toLocaleString()}
              </strong>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
