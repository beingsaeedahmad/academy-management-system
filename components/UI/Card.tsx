"use client";

import * as React from "react";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  hover?: boolean;
  className?: string;
}

export default function Card({
  children,
  title,
  subtitle,
  icon,
  action,
  hover = true,
  className = "",
}: CardProps) {
  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl
        border border-white/[0.08]
        bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-950/95
        shadow-[0_10px_35px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]
        backdrop-blur-md
        ${
          hover
            ? "transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.15] hover:shadow-[0_18px_42px_rgba(2,6,23,0.6),inset_0_1px_0_rgba(255,255,255,0.1)]"
            : ""
        }
        ${className}
      `}
    >
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      {(title || subtitle || icon || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4.5">
          <div className="flex items-center gap-3.5">
            {icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-400/20">
                {icon}
              </div>
            )}

            <div>
              {title && (
                <h2 className="text-[15px] font-semibold tracking-tight text-white">
                  {title}
                </h2>
              )}

              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>

          {action}
        </div>
      )}

      <div className="px-6 py-5">{children}</div>
    </div>
  );
}
