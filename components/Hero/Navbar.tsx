"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Bell,
  Moon,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";

import GlobalSearch from "@/components/Search/GlobalSearch";

type ThemePreference = "dark" | "light" | "system";

interface NotificationPreferences {
  enabled: boolean;
  attendanceAlerts: boolean;
  feeAlerts: boolean;
  admissionAlerts: boolean;
  systemAlerts: boolean;
}

interface NavbarSettings {
  account?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    avatar?: string;
  };
  appearance?: {
    theme?: ThemePreference;
  };
  notifications?: Partial<NotificationPreferences>;
}

const defaultNotifications: NotificationPreferences = {
  enabled: true,
  attendanceAlerts: true,
  feeAlerts: true,
  admissionAlerts: true,
  systemAlerts: true,
};

function readNavbarSettings(): NavbarSettings {
  const raw = localStorage.getItem("academy-settings");
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null
      ? (parsed as NavbarSettings)
      : {};
  } catch {
    return {};
  }
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "dark" || value === "light" || value === "system";
}

function resolveDarkTheme(preference: ThemePreference) {
  if (preference !== "system") return preference === "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
}

export default function Navbar({
  showBackToDashboard = false,
}: {
  showBackToDashboard?: boolean;
}) {
  const [currentTime, setCurrentTime] = useState("");
  const [dark, setDark] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [adminName, setAdminName] = useState("Saeed Ahmad");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminAvatar, setAdminAvatar] = useState("");
  const [notifications, setNotifications] = useState(defaultNotifications);

  const applyTheme = useCallback((nextDark: boolean) => {
    const root = document.documentElement;
    root.style.setProperty(
      "--background",
      nextDark ? "#020817" : "#f2f4f7"
    );
    root.style.setProperty(
      "--foreground",
      nextDark ? "#f8fafc" : "#202b3c"
    );
    root.dataset.theme = nextDark ? "dark" : "light";
    setDark(nextDark);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleString("en-US", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };

    const syncSettings = () => {
      const settings = readNavbarSettings();
      const firstName = settings.account?.firstName?.trim() ?? "";
      const lastName = settings.account?.lastName?.trim() ?? "";
      setAdminName(`${firstName} ${lastName}`.trim() || "Saeed Ahmad");
      setAdminEmail(settings.account?.email?.trim() ?? "");
      setAdminAvatar(settings.account?.avatar ?? "");
      setNotifications({
        ...defaultNotifications,
        ...settings.notifications,
      });

      const savedPreference = settings.appearance?.theme;
      const legacyTheme = localStorage.getItem("academy-theme");
      const preference = isThemePreference(savedPreference)
        ? savedPreference
        : legacyTheme === "light"
          ? "light"
          : legacyTheme === "dark"
            ? "dark"
            : "light";
      applyTheme(resolveDarkTheme(preference));
    };

    syncSettings();
    updateTime();
    const interval = setInterval(updateTime, 60_000);
    const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      if (readNavbarSettings().appearance?.theme === "system") {
        applyTheme(resolveDarkTheme("system"));
      }
    };

    window.addEventListener("storage", syncSettings);
    window.addEventListener("academy-settings-updated", syncSettings);
    systemTheme?.addEventListener("change", handleSystemThemeChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", syncSettings);
      window.removeEventListener("academy-settings-updated", syncSettings);
      systemTheme?.removeEventListener("change", handleSystemThemeChange);
    };
  }, [applyTheme]);

  useEffect(() => {
    function handleClickOutside(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        !event.target.closest("[data-navbar-menu]")
      ) {
        setProfileOpen(false);
        setAlertsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setAlertsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function toggleTheme() {
    const nextDark = !dark;
    const nextPreference = nextDark ? "dark" : "light";
    const settings = readNavbarSettings();
    const rawSettings = localStorage.getItem("academy-settings");

    if (!rawSettings || Object.keys(settings).length > 0) {
      localStorage.setItem(
        "academy-settings",
        JSON.stringify({
          ...settings,
          appearance: {
            ...settings.appearance,
            theme: nextPreference,
          },
        })
      );
    }

    localStorage.setItem("academy-theme", nextPreference);
    applyTheme(nextDark);
    window.dispatchEvent(new Event("academy-settings-updated"));
  }

  const initials =
    adminName
      .split(/\s+/)
      .map((part) => part[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase() || "SA";

  const enabledAlerts = [
    notifications.attendanceAlerts && "Attendance",
    notifications.feeAlerts && "Fees",
    notifications.admissionAlerts && "Admissions",
    notifications.systemAlerts && "System",
  ].filter(Boolean);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
        dark
          ? "border-slate-800/80 bg-[#020817]/85"
          : "border-slate-200/80 bg-white/90"
      }`}
    >
      <div className="flex h-[72px] items-center justify-between gap-3 px-3 sm:gap-4 sm:px-4 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {showBackToDashboard && (
            <Link
              href="/dashboard"
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                dark
                  ? "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:bg-slate-900 hover:text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}
          <div className="min-w-0 flex-1">
            <GlobalSearch />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {currentTime && (
            <div
              className={`hidden rounded-xl border px-3 py-2 text-xs font-medium tabular-nums lg:block ${
                dark
                  ? "border-slate-800/80 bg-slate-900/50 text-slate-400"
                  : "border-slate-200 bg-slate-50 text-slate-600"
              }`}
            >
              {currentTime}
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              dark
                ? "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div className="relative" data-navbar-menu>
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((open) => !open);
                setProfileOpen(false);
              }}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                dark
                  ? "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
              aria-label="Notifications"
              aria-expanded={alertsOpen}
              aria-haspopup="dialog"
              title="Notifications"
            >
              <Bell size={16} />
            </button>

            {alertsOpen && (
              <div
                role="dialog"
                aria-label="Notification preferences"
                className={`absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border p-4 shadow-2xl ${
                  dark
                    ? "border-slate-800 bg-slate-950 text-white"
                    : "border-slate-200 bg-white text-slate-900"
                }`}
              >
                <p className="text-sm font-semibold">Notifications</p>
                <p
                  className={`mt-2 text-xs leading-5 ${
                    dark ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {notifications.enabled
                    ? enabledAlerts.length
                      ? `Alerts are enabled for ${enabledAlerts.join(", ")}.`
                      : "Notifications are enabled, but no alert categories are selected."
                    : "Notifications are currently disabled."}
                </p>
                <p
                  className={`mt-2 text-xs ${
                    dark ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  There are no new notifications.
                </p>
                <Link
                  href="/settings"
                  onClick={() => setAlertsOpen(false)}
                  className="mt-4 inline-flex text-xs font-semibold text-blue-500 transition hover:text-blue-400"
                >
                  Manage notification settings
                </Link>
              </div>
            )}
          </div>

          <div className="relative" data-navbar-menu>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open);
                setAlertsOpen(false);
              }}
              className={`flex items-center gap-2 rounded-xl border py-1.5 pl-1.5 pr-2 sm:pr-3 text-left transition ${
                dark
                  ? "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
              aria-label={`Open ${adminName} profile menu`}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              title="Profile"
            >
              {adminAvatar ? (
                <Image
                  src={adminAvatar}
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-xs font-bold text-white">
                  {initials}
                </span>
              )}
              <span className="hidden sm:block">
                <span
                  className={`block max-w-36 truncate text-xs font-semibold ${
                    dark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {adminName}
                </span>
                <span
                  className={`block text-[11px] ${
                    dark ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  Administrator
                </span>
              </span>
            </button>

            {profileOpen && (
              <div
                role="menu"
                className={`absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border shadow-2xl ${
                  dark
                    ? "border-slate-800 bg-slate-950"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div
                  className={`border-b px-4 py-3 ${
                    dark ? "border-slate-800" : "border-slate-200"
                  }`}
                >
                  <p
                    className={`truncate text-sm font-semibold ${
                      dark ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {adminName}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {adminEmail || "Academy Administrator"}
                  </p>
                </div>
                <Link
                  href="/settings"
                  role="menuitem"
                  className={`flex items-center gap-2 px-4 py-3 text-sm transition ${
                    dark
                      ? "text-slate-300 hover:bg-slate-900 hover:text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings size={15} />
                  Settings
                </Link>
                <Link
                  href="/students"
                  role="menuitem"
                  className={`flex items-center gap-2 px-4 py-3 text-sm transition ${
                    dark
                      ? "text-slate-300 hover:bg-slate-900 hover:text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                  onClick={() => setProfileOpen(false)}
                >
                  <UserRound size={15} />
                  Students
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
