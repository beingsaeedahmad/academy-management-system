import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  GraduationCap,
  Quote,
  Users,
  Wallet,
} from "lucide-react";

import DashboardFeatures from "@/components/Hero/DashboardFeatures";
import DashboardFooter from "@/components/Hero/DashboardFooter";

const workflow = [
  {
    number: "01",
    title: "Bring your academy together",
    description:
      "Keep admissions, student profiles, classes, subjects, and teacher records organized in one system.",
    icon: Users,
    href: "/admissions",
    action: "Manage admissions",
  },
  {
    number: "02",
    title: "Stay on top of each school day",
    description:
      "Record attendance and fee collections with clear dates, balances, and student histories.",
    icon: CalendarCheck2,
    href: "/attendance",
    action: "Open attendance",
  },
  {
    number: "03",
    title: "Understand academic progress",
    description:
      "Review results, reports, and analytics to see the information that helps you plan ahead.",
    icon: BarChart3,
    href: "/reports",
    action: "Explore reports",
  },
];

const benefits = [
  {
    title: "One organized record",
    description:
      "Find student, class, subject, and teacher information without searching across separate lists.",
    icon: BookOpenCheck,
  },
  {
    title: "Clearer fee tracking",
    description:
      "See paid amounts, outstanding dues, and payment dates together with each fee record.",
    icon: Wallet,
  },
  {
    title: "Useful academic insight",
    description:
      "Bring attendance and exam information into reports that are easier to review and act on.",
    icon: BarChart3,
  },
];

const faqs = [
  {
    question: "What can I manage with Saeed Academy?",
    answer:
      "The system includes admissions, student profiles, teachers, classes, subjects, attendance, fees, exam results, reports, and analytics.",
  },
  {
    question: "Can I track fee payments and outstanding dues?",
    answer:
      "Yes. The Fees section shows collection status, paid and remaining amounts, and the payment date recorded for each collection.",
  },
  {
    question: "Where can I review student attendance and results?",
    answer:
      "Use the Attendance section for attendance records and the Results section for exam performance. Reports and Analytics provide broader summaries.",
  },
  {
    question: "How do I open the academy management dashboard?",
    answer:
      "Select Open Dashboard to access the academy workspace and its management pages.",
  },
];

export default function AcademyLandingPage() {
  return (
    <div className="min-h-screen bg-[#020817] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#020817]/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1920px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10 2xl:px-14">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-300/20">
              <GraduationCap size={21} />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-wide text-white">
                SAEED ACADEMY
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-400">
                Academy Management System
              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full items-center gap-5 overflow-x-auto text-sm text-slate-300 md:order-none md:w-auto"
          >
            <a className="whitespace-nowrap transition hover:text-cyan-300" href="#features">
              Features
            </a>
            <a className="whitespace-nowrap transition hover:text-cyan-300" href="#workflow">
              How it works
            </a>
            <a className="whitespace-nowrap transition hover:text-cyan-300" href="#testimonials">
              Testimonials
            </a>
            <a className="whitespace-nowrap transition hover:text-cyan-300" href="#faq">
              FAQs
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Open Dashboard
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1920px] space-y-20 px-5 py-8 sm:px-8 sm:py-12 lg:space-y-24 lg:px-10 2xl:px-14">
        <DashboardFeatures />

        <section id="workflow" aria-labelledby="workflow-title">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              A simpler workflow
            </p>
            <h2
              id="workflow-title"
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              From daily records to a clearer overview
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              Keep the important parts of academy administration connected,
              from a student&apos;s first day through their academic progress.
            </p>
          </div>

          <div className="mt-9 grid gap-4 lg:grid-cols-3">
            {workflow.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-slate-900/80 to-slate-950/90 p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.16em] text-cyan-300">
                      STEP {step.number}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-300/15">
                      <Icon size={19} />
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 min-h-14 text-sm leading-6 text-slate-400">
                    {step.description}
                  </p>
                  <Link
                    href={step.href}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    {step.action}
                    <ArrowRight size={15} />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="benefits-title"
          className="grid gap-8 rounded-3xl border border-cyan-300/10 bg-gradient-to-br from-cyan-950/30 via-slate-900/70 to-slate-950/90 p-6 sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:p-12"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Made for everyday work
            </p>
            <h2
              id="benefits-title"
              className="mt-3 text-3xl font-bold leading-tight text-white"
            >
              Less time searching.
              <br />
              More time supporting learning.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              A connected view of the records and routines that keep your
              academy moving.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.08] px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-300/[0.14]"
            >
              Explore the workspace
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <article
                  key={benefit.title}
                  className="rounded-2xl border border-white/[0.08] bg-slate-950/50 p-5"
                >
                  <Icon size={20} className="text-cyan-300" />
                  <h3 className="mt-4 text-sm font-semibold text-white">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {benefit.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="testimonials" aria-labelledby="testimonials-title">
          <div className="grid gap-8 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-slate-900/90 to-slate-950/95 p-6 sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:p-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                Testimonials
              </p>
              <h2
                id="testimonials-title"
                className="mt-3 text-3xl font-bold text-white"
              >
                Real experiences deserve real voices.
              </h2>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-slate-950/60 p-6 sm:p-8">
              <Quote size={24} className="text-cyan-300" />
              <p className="mt-4 text-sm leading-7 text-slate-300">
                We only feature feedback that comes from real members of the
                academy community. Share an approved quote from a parent,
                student, or educator to have their experience included here.
              </p>
              <p className="mt-5 text-xs font-medium text-slate-500">
                Verified community feedback
              </p>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                Frequently asked questions
              </p>
              <h2
                id="faq-title"
                className="mt-3 text-3xl font-bold text-white sm:text-4xl"
              >
                A few helpful answers
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-400">
                Learn how the academy workspace brings its main management
                tools together.
              </p>
            </div>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5 open:border-cyan-300/20"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white marker:hidden">
                    {faq.question}
                    <span className="text-cyan-300 transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-7 text-sm leading-6 text-slate-400">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-cyan-300/15 bg-gradient-to-r from-cyan-950/70 via-blue-950/50 to-slate-900 p-7 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-cyan-200">
                <CheckCircle2 size={17} />
                Your academy, organized in one place
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to get started?
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Open your workspace to manage students, attendance, fees, and
                academic progress.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Open Dashboard
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <DashboardFooter />
      </main>
    </div>
  );
}
