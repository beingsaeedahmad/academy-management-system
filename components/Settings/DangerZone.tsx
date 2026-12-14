"use client";

import { useState } from "react";
import {
  AlertOctagon,
  Database,
  LogOut,
  RotateCcw,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";

import SettingsSection from "./SettingsSection";

interface DangerZoneProps {
  onResetSettings?: () => void;
  onClearData?: () => void;
  onLogout?: () => void;
}

type PendingAction = "reset" | "clear" | "logout" | null;

export default function DangerZone({
  onResetSettings,
  onClearData,
  onLogout,
}: DangerZoneProps) {
  const [confirmAction, setConfirmAction] = useState<PendingAction>(null);

  const actionDetails: Record<
    Exclude<PendingAction, null>,
    { title: string; message: string; confirmLabel: string; run?: () => void }
  > = {
    reset: {
      title: "Reset All Settings?",
      message:
        "This will restore General, Academy, Appearance, Notification, Security, Account, and Backup preferences to default values. Student and fee database records remain untouched.",
      confirmLabel: "Yes, Reset Settings",
      run: onResetSettings,
    },
    clear: {
      title: "Clear Local Application Cache?",
      message:
        "This will remove cached local preferences, saved theme overrides, and backup history logs from this browser. Your PostgreSQL database records will stay safe.",
      confirmLabel: "Yes, Clear Cache",
      run: onClearData,
    },
    logout: {
      title: "Sign Out Administrator Session?",
      message:
        "You will be signed out of the current settings session and returned to the main dashboard.",
      confirmLabel: "Yes, Sign Out",
      run: onLogout,
    },
  };

  return (
    <SettingsSection
      title="Danger Zone"
      description="Sensitive actions that can affect your system configuration and data."
      icon={<TriangleAlert className="h-5 w-5" />}
    >
      <div className="space-y-4">
        {/* Warning */}
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
              <AlertOctagon className="h-5 w-5 text-red-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-red-300">
                Proceed With Caution
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Actions in this section may change or clear system
                preferences. Make sure you have exported a recent backup before
                performing any reset action.
              </p>
            </div>
          </div>
        </div>

        {/* Reset Settings */}
        <DangerAction
          icon={<RotateCcw className="h-4 w-4" />}
          title="Reset Settings"
          description="Restore system settings to their default values. Your students, fees, attendance, and other database records will not be affected."
          buttonLabel="Reset Settings"
          onClick={() => setConfirmAction("reset")}
          disabled={!onResetSettings}
        />

        {/* Clear Data */}
        <DangerAction
          icon={<Database className="h-4 w-4" />}
          title="Clear Cached App Data"
          description="Remove locally cached preferences and backup logs from this browser without deleting PostgreSQL database records."
          buttonLabel="Clear Cache"
          onClick={() => setConfirmAction("clear")}
          disabled={!onClearData}
        />

        {/* Logout */}
        <DangerAction
          icon={<LogOut className="h-4 w-4" />}
          title="Sign Out"
          description="End your current administrator session and return to the main dashboard."
          buttonLabel="Sign Out"
          onClick={() => setConfirmAction("logout")}
          disabled={!onLogout}
        />

        {/* Permanent Delete */}
        <div className="rounded-xl border border-red-500/20 bg-red-500/[0.03] p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                <Trash2 className="h-4 w-4" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-red-300">
                  Permanent Database Deletion
                </h3>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                  Wiping live PostgreSQL student and financial tables is
                  intentionally locked from the browser to protect academy
                  records. Use the Backup section to export archives.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-2 text-sm font-medium text-red-400 opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Locked
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-red-500/30 bg-slate-950 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                  <TriangleAlert className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {actionDetails[confirmAction].title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              {actionDetails[confirmAction].message}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = actionDetails[confirmAction].run;
                  setConfirmAction(null);
                  if (fn) fn();
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-500"
              >
                {actionDetails[confirmAction].confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </SettingsSection>
  );
}

/* -------------------------------------------------------------------------- */
/* Danger Action                                                              */
/* -------------------------------------------------------------------------- */

interface DangerActionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  onClick?: () => void;
  disabled?: boolean;
}

function DangerAction({
  icon,
  title,
  description,
  buttonLabel,
  onClick,
  disabled = false,
}: DangerActionProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/5 text-red-400">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-medium text-slate-200">{title}</h3>

          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={[
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition",
          disabled
            ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-slate-600"
            : "border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10",
        ].join(" ")}
      >
        {icon}
        {buttonLabel}
      </button>
    </div>
  );
}
