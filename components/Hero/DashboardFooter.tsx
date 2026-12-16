import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";

const navigationGroups = [
  {
    title: "Academy",
    links: [
      { title: "Admissions", href: "/admissions" },
      { title: "Students", href: "/students" },
      { title: "Teachers", href: "/teachers" },
    ],
  },
  {
    title: "Academics",
    links: [
      { title: "Attendance", href: "/attendance" },
      { title: "Classes", href: "/classes" },
      { title: "Subjects", href: "/subjects" },
      { title: "Results", href: "/results" },
    ],
  },
  {
    title: "Management",
    links: [
      { title: "Fees", href: "/fees" },
      { title: "Reports", href: "/reports" },
      { title: "Analytics", href: "/analytics" },
      { title: "Settings", href: "/settings" },
    ],
  },
];

export default function DashboardFooter() {
  return (
    <footer className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-slate-900/90 to-slate-950/95 shadow-[0_14px_40px_rgba(2,6,23,0.35)]">
      <div className="grid gap-8 p-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))] lg:p-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
              <GraduationCap size={22} />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-wide text-white">
                SAEED ACADEMY
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Academy Management System
              </span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            Your central workspace for student records, academics, fee
            management, and academy performance.
          </p>
        </div>

        {navigationGroups.map((group) => (
          <nav key={group.title} aria-label={`${group.title} links`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
              {group.title}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-slate-400 transition hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {link.title}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-white/[0.07] px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>
          © {new Date().getFullYear()} Saeed Educational Academy. All rights
          reserved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 font-medium text-slate-400 transition hover:text-white"
        >
          Back to dashboard
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </footer>
  );
}
