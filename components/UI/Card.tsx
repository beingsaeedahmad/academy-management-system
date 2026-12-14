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
        border border-[var(--panel-border)]
        bg-[var(--panel)]
        shadow-[0_8px_24px_rgba(27,39,56,0.06)]
        ${
          hover
            ? "transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_30px_rgba(27,39,56,0.1)]"
            : ""
        }
        ${className}
      `}
    >
      {(title || subtitle || icon || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--panel-border)] px-6 py-4.5">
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
