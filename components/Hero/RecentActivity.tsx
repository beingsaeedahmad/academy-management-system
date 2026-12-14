"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Card from "../UI/Card";
import {
  UserPlus,
  Wallet,
  CalendarCheck2,
  BookOpen,
  Activity,
  ArrowUpRight,
} from "lucide-react";

import {
  getRecentActivity,
  type DashboardActivity,
  type ActivityType,
} from "@/actions/dashboardActions";
import { formatRelativeTime } from "@/lib/formatRelativeTime";

const activityConfig: Record<
  ActivityType,
  {
    label: string;
    icon: typeof UserPlus;
    color: string;
    bg: string;
    ring: string;
    badge: string;
  }
> = {
  admission: {
    label: "Admission",
    icon: UserPlus,
    color: "text-blue-400",
    bg: "bg-blue-500/12",
    ring: "ring-blue-400/20",
    badge: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  },
  fee: {
    label: "Fee",
    icon: Wallet,
    color: "text-emerald-400",
    bg: "bg-emerald-500/12",
    ring: "ring-emerald-400/20",
    badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },
  attendance: {
    label: "Attendance",
    icon: CalendarCheck2,
    color: "text-amber-400",
    bg: "bg-amber-500/12",
    ring: "ring-amber-400/20",
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },
  note: {
    label: "Note",
    icon: BookOpen,
    color: "text-violet-400",
    bg: "bg-violet-500/12",
    ring: "ring-violet-400/20",
    badge: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  },
};

function ActivitySkeleton() {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-3.5 rounded-xl border border-white/[0.06] bg-slate-900/40 p-3.5"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-800" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-36 rounded bg-slate-800" />
            <div className="h-3 w-full rounded bg-slate-800/70" />
          </div>
          <div className="h-5 w-16 rounded-lg bg-slate-800/60" />
        </div>
      ))}
    </div>
  );
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<DashboardActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadActivity() {
      try {
        const data = await getRecentActivity();
        setActivities(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadActivity();
  }, []);

  return (
    <Card
      hover={false}
      title="Recent Activity"
      subtitle="Latest updates from your academy"
      icon={<Activity size={19} />}
      action={
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            Live Feed
          </span>
          {!loading && activities.length > 0 && (
            <span className="rounded-xl border border-white/[0.07] bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-slate-300">
              {activities.length}
            </span>
          )}
        </div>
      }
    >
      {loading ? (
        <ActivitySkeleton />
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-slate-950/40 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-slate-900 text-slate-500">
            <Activity size={20} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-300">
            No recent activity yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Admissions, fees, and attendance will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {activities.slice(0, 6).map((activity) => {
            const config = activityConfig[activity.type];
            const Icon = config.icon;

            return (
              <Link
                key={activity.id}
                href={activity.href}
                className="group flex items-center gap-3.5 rounded-xl border border-white/[0.06] bg-gradient-to-b from-slate-900/60 to-slate-950/80 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-slate-900/85 hover:shadow-[0_10px_24px_rgba(2,6,23,0.45)]"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${config.bg} ${config.ring}`}
                >
                  <Icon className={config.color} size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-white transition-colors group-hover:text-cyan-300">
                      {activity.title}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${config.badge}`}
                    >
                      {config.label}
                    </span>
                  </div>

                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {activity.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <time className="rounded-lg border border-white/[0.06] bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium tabular-nums text-slate-400">
                    {formatRelativeTime(activity.timestamp)}
                  </time>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-600 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Card>
  );
}
