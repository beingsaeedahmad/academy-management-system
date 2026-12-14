"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";

import Card from "../UI/Card";
import {
  getMonthlyChartData,
  type MonthlyChartPoint,
} from "@/actions/dashboardActions";
import { TrendingUp, Wallet } from "lucide-react";

function ChartTooltip({
  active,
  payload,
  label,
  valuePrefix = "",
  accentColor = "#38bdf8",
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  valuePrefix?: string;
  accentColor?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(2,6,23,0.7)] backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-1 text-sm font-bold tabular-nums text-white">
        {valuePrefix}
        {payload[0].value.toLocaleString()}
      </p>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-[280px] animate-pulse items-end gap-3 px-4 pb-8">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex-1 rounded-t-lg bg-slate-800/80"
          style={{ height: `${38 + index * 10}%` }}
        />
      ))}
    </div>
  );
}

export default function Charts() {
  const [data, setData] = useState<MonthlyChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCharts() {
      try {
        const chartData = await getMonthlyChartData();
        setData(chartData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadCharts();
  }, []);

  const totals = useMemo(() => {
    return data.reduce(
      (acc, point) => ({
        students: acc.students + point.students,
        fees: acc.fees + point.fees,
      }),
      { students: 0, fees: 0 }
    );
  }, [data]);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card
        hover={false}
        title="Student Admissions"
        subtitle="New enrollments over the last 6 months"
        icon={<TrendingUp size={19} />}
        action={
          !loading && (
            <div className="rounded-xl border border-white/[0.07] bg-slate-900/80 px-3 py-1.5 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                6-Mo Total
              </p>
              <p className="text-sm font-bold tabular-nums text-white">
                {totals.students.toLocaleString()}
              </p>
            </div>
          )
        }
      >
        {loading ? (
          <ChartSkeleton />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart
              data={data}
              margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="admissionsGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.38} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.09)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <Tooltip content={<ChartTooltip accentColor="#60a5fa" />} />
              <Area
                type="monotone"
                dataKey="students"
                stroke="#60a5fa"
                strokeWidth={2.25}
                fill="url(#admissionsGradient)"
                activeDot={{
                  r: 5,
                  fill: "#60a5fa",
                  stroke: "#0f172a",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card
        hover={false}
        title="Fee Collection"
        subtitle="Amount collected over the last 6 months"
        icon={<Wallet size={19} />}
        action={
          !loading && (
            <div className="rounded-xl border border-white/[0.07] bg-slate-900/80 px-3 py-1.5 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                6-Mo Total
              </p>
              <p className="text-sm font-bold tabular-nums text-cyan-300">
                Rs. {totals.fees.toLocaleString()}
              </p>
            </div>
          )
        }
      >
        {loading ? (
          <ChartSkeleton />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 8,
                left: -8,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="feeBarGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity={0.75} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148, 163, 184, 0.09)"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 12,
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 12,
                }}
                tickFormatter={(value) =>
                  value >= 1000
                    ? `${Math.round(value / 1000)}k`
                    : String(value)
                }
              />

              <Tooltip
                cursor={{ fill: "rgba(148, 163, 184, 0.06)", radius: 8 }}
                content={
                  <ChartTooltip valuePrefix="Rs. " accentColor="#22d3ee" />
                }
              />

              <Bar
                dataKey="fees"
                fill="url(#feeBarGradient)"
                radius={[8, 8, 2, 2]}
                maxBarSize={44}
                activeBar={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}
