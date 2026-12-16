import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  GraduationCap,
  School,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

const features = [
  {
    title: "Student Management",
    description: "Keep student profiles and academic records organized.",
    href: "/students",
    icon: GraduationCap,
    color: "text-blue-300",
    iconBg: "bg-blue-500/10 ring-blue-400/15",
  },
  {
    title: "Admissions",
    description: "Register new students and manage enrollment details.",
    href: "/admissions",
    icon: UserPlus,
    color: "text-rose-400",
    iconBg: "bg-violet-500/10 ring-violet-400/15",
  },
  {
    title: "Attendance",
    description: "Record daily attendance and follow student participation.",
    href: "/attendance",
    icon: CalendarCheck2,
    color: "text-emerald-300",
    iconBg: "bg-emerald-500/10 ring-emerald-400/15",
  },
  {
    title: "Fee Management",
    description: "Track collections, payment dates, and outstanding dues.",
    href: "/fees",
    icon: Wallet,
    color: "text-cyan-300",
    iconBg: "bg-cyan-500/10 ring-cyan-400/15",
  },
  {
    title: "Class Management",
    description: "Organize students into clear academic groups.",
    href: "/classes",
    icon: BookOpenCheck,
    color: "text-blue-400",
    iconBg: "bg-sky-500/10 ring-sky-400/15",
  },
  {
    title: "Subjects & Curriculum",
    description: "Keep subject information and learning materials organized.",
    href: "/subjects",
    icon: BookOpenCheck,
    color: "text-cyan-400",
    iconBg: "bg-teal-500/10 ring-teal-400/15",
  },
  {
    title: "Teacher Directory",
    description: "Access teacher records and keep staff information close.",
    href: "/teachers",
    icon: Users,
    color: "text-blue-400",
    iconBg: "bg-indigo-500/10 ring-indigo-400/15",
  },
  {
    title: "Exam Results",
    description: "Manage assessment results and review academic progress.",
    href: "/results",
    icon: School,
    color: "text-rose-400",
    iconBg: "bg-fuchsia-500/10 ring-fuchsia-400/15",
  },
  {
    title: "Reports & Insights",
    description: "Turn academy activity into clear reports and insights.",
    href: "/reports",
    icon: BarChart3,
    color: "text-amber-300",
    iconBg: "bg-amber-500/10 ring-amber-400/15",
  },
  {
    title: "Analytics",
    description: "Explore academy-wide trends and performance.",
    href: "/analytics",
    icon: TrendingUp,
    color: "text-amber-400",
    iconBg: "bg-orange-500/10 ring-orange-400/15",
  },
];

export default function DashboardFeatures() {
  return (
    <section
      id="features"
      className="space-y-8"
      aria-labelledby="academy-intro-title"
    >
      <div className="grid overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-slate-900/90 via-slate-900/75 to-slate-950/95 shadow-[0_16px_44px_rgba(2,6,23,0.4)] lg:grid-cols-[0.85fr_1.15fr]">
        <Link
          href="/dashboard"
          aria-label="Open the Saeed Academy dashboard"
          className="group relative block min-h-[320px] overflow-hidden bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300 sm:min-h-[400px]"
        >
          <Image
            src="/images/saeed-ahmad.png"
            alt="Portrait of Saeed Ahmad"
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            loading="eager"
            className="object-contain"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(2, 8, 23, 0.88), transparent 58%)",
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Saeed Educational Academy
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-lg font-semibold text-white">
                A connected place for your entire academy.
              </p>
              <ArrowUpRight
                size={18}
                className="shrink-0 text-cyan-200 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </div>
          <div className="pointer-events-none absolute left-5 top-5 rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md sm:left-7 sm:top-7">
            Built for better learning
          </div>
        </Link>

        <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">
            <ClipboardList size={13} />
            One academy. One workspace.
          </div>
          <h1
            id="academy-intro-title"
            className="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl"
          >
            Manage your academy with{" "}
            <span className="text-cyan-400">
              clarity and confidence.
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Saeed Educational Academy brings the essential tools for everyday
            school operations together in one place. Manage student records,
            admissions, attendance, fees, classes, and results—then use clear
            reports to understand how your academy is progressing.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/students"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              Explore student records
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              View academy insights
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Academy features
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              Everything you need to run your academy
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-400">
            Open any feature directly to manage the daily work behind a
            well-organized learning environment.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link
                key={feature.title}
                href={feature.href}
                className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-slate-900/75 to-slate-950/90 p-5 transition hover:-translate-y-0.5 hover:border-cyan-400/25 hover:shadow-[0_12px_28px_rgba(2,6,23,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${feature.iconBg}`}
                >
                  <Icon size={19} className={feature.color} />
                </span>
                <span className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">
                    {feature.title}
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                  />
                </span>
                <span className="mt-1.5 block text-xs leading-5 text-slate-400">
                  {feature.description}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
