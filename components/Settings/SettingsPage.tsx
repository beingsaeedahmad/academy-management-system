"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Database,
  Palette,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle,
  X,
} from "lucide-react";

import GeneralSettings from "./GeneralSettings";
import AcademySettings from "./AcademySettings";
import AppearanceSettings from "./AppearanceSettings";
import NotificationSettings from "./NotificationSettings";
import SecuritySettings from "./SecuritySettings";
import AccountSettings from "./AccountSettings";
import BackupSettings from "./BackupSettings";
import DangerZone from "./DangerZone";

import {
  getSystemHealthStatus,
  type SystemHealthStatus,
} from "@/actions/settingsActions";
import {
  AppearanceSettings as AppearanceSettingsType,
  SettingsData,
  SettingsSection,
} from "./settingsTypes";

/* ============================================================
   DEFAULT SETTINGS
============================================================ */

const defaultSettings: SettingsData = {
  general: {
    academyName: "Saeed Educational Academy",
    academyEmail: "",
    academyPhone: "",
    academyAddress: "",
    timezone: "Asia/Karachi (PKT)",
    language: "English",
    dateFormat: "DD/MM/YYYY",
    currency: "PKR — Pakistani Rupee",
  },

  academy: {
    name: "Saeed Educational Academy",
    phone: "",
    email: "",
    website: "",
    establishedYear: "2020",
    address: "",
    city: "",
    country: "Pakistan",
  },

  appearance: {
    theme: "light",
    accentColor: "blue",
    sidebarDensity: "comfortable",
  },

  notifications: {
    enabled: true,
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    attendanceAlerts: true,
    feeAlerts: true,
    admissionAlerts: true,
    systemAlerts: true,
  },

  security: {
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: false,
    sessionTimeout: "30 minutes",
    loginProtection: "Standard",
  },

  account: {
    firstName: "Saeed",
    lastName: "Ahmad",
    email: "",
    phone: "",
    username: "administrator",
    avatar: "",
  },

  backup: {
    automaticBackup: true,
    frequency: "Daily",
    retention: "30 days",
    lastBackupDate: "Never",
  },

  danger: {
    confirmBeforeDelete: true,
  },
};

/* ============================================================
   HELPERS
============================================================ */

function mergeStoredSettings(parsed: Partial<SettingsData>): SettingsData {
  return {
    general: { ...defaultSettings.general, ...(parsed.general ?? {}) },
    academy: { ...defaultSettings.academy, ...(parsed.academy ?? {}) },
    appearance: {
      ...defaultSettings.appearance,
      ...(parsed.appearance ?? {}),
    },
    notifications: {
      ...defaultSettings.notifications,
      ...(parsed.notifications ?? {}),
    },
    security: { ...defaultSettings.security, ...(parsed.security ?? {}) },
    account: { ...defaultSettings.account, ...(parsed.account ?? {}) },
    backup: { ...defaultSettings.backup, ...(parsed.backup ?? {}) },
    danger: { ...defaultSettings.danger, ...(parsed.danger ?? {}) },
  };
}

function readInitialSettings(): SettingsData {
  if (typeof window === "undefined") return defaultSettings;
  const stored = localStorage.getItem("academy-settings");
  if (!stored) return defaultSettings;

  try {
    return mergeStoredSettings(JSON.parse(stored) as Partial<SettingsData>);
  } catch {
    return defaultSettings;
  }
}

function applyAppearanceToDom(appearance: AppearanceSettingsType) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const useDark =
    appearance.theme === "dark" ||
    (appearance.theme === "system" && prefersDark);

  if (useDark) {
    root.style.setProperty("--background", "#020817");
    root.style.setProperty("--foreground", "#f8fafc");
    root.dataset.theme = "dark";
    localStorage.setItem("academy-theme", "dark");
  } else {
    root.style.setProperty("--background", "#f2f4f7");
    root.style.setProperty("--foreground", "#202b3c");
    root.dataset.theme = "light";
    localStorage.setItem("academy-theme", "light");
  }

  const accentMap: Record<AppearanceSettingsType["accentColor"], string> = {
    blue: "#3b82f6",
    violet: "#8b5cf6",
    emerald: "#10b981",
    amber: "#f59e0b",
    rose: "#f43f5e",
  };
  root.dataset.accent = appearance.accentColor;
  root.style.setProperty(
    "--accent-color",
    accentMap[appearance.accentColor] ?? "#3b82f6"
  );
}

/* ============================================================
   SIDEBAR DATA
============================================================ */

interface SidebarItem {
  id: SettingsSection;
  label: string;
  description: string;
  icon: React.ElementType;
}

interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

const sidebarGroups: SidebarGroup[] = [
  {
    title: "GENERAL",
    items: [
      {
        id: "general",
        label: "General",
        description: "Manage general preferences",
        icon: SlidersHorizontal,
      },
      {
        id: "academy",
        label: "Academy",
        description: "Manage academy information",
        icon: Building2,
      },
    ],
  },
  {
    title: "PERSONALIZATION",
    items: [
      {
        id: "appearance",
        label: "Appearance",
        description: "Customize the system appearance",
        icon: Palette,
      },
      {
        id: "notifications",
        label: "Notifications",
        description: "Manage notification preferences",
        icon: Bell,
      },
    ],
  },
  {
    title: "SECURITY & ACCOUNT",
    items: [
      {
        id: "security",
        label: "Security",
        description: "Manage security preferences",
        icon: ShieldCheck,
      },
      {
        id: "account",
        label: "Account",
        description: "Manage your account information",
        icon: UserCircle,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        id: "backup",
        label: "Backup",
        description: "Manage system backups",
        icon: Database,
      },
    ],
  },
];

/* ============================================================
   SETTINGS PAGE
============================================================ */

export default function SettingsPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("general");
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [health, setHealth] = useState<SystemHealthStatus | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const loaded = readInitialSettings();
      setSettings(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyAppearanceToDom(settings.appearance);
  }, [settings.appearance]);

  useEffect(() => {
    let active = true;

    getSystemHealthStatus()
      .then((res) => {
        if (active) setHealth(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function updateSettings<
    S extends keyof SettingsData,
    K extends keyof SettingsData[S],
  >(section: S, field: K, value: SettingsData[S][K]) {
    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));
  }

  async function handleSave(customData?: SettingsData) {
    setSaving(true);

    try {
      const toSave = customData ?? settings;
      localStorage.setItem("academy-settings", JSON.stringify(toSave));
      applyAppearanceToDom(toSave.appearance);
      window.dispatchEvent(new Event("academy-settings-updated"));

      await new Promise((resolve) => setTimeout(resolve, 250));
      setSavedAt(new Date().toLocaleTimeString());
      setToast("Settings saved successfully.");
    } finally {
      setSaving(false);
    }
  }

  function handleImportSettings(restored: Partial<SettingsData>) {
    const merged = mergeStoredSettings({ ...settings, ...restored });
    setSettings(merged);
    localStorage.setItem("academy-settings", JSON.stringify(merged));
    applyAppearanceToDom(merged.appearance);
    setSavedAt(new Date().toLocaleTimeString());
    setToast("Backup preferences restored.");
  }

  function handleResetSettings() {
    setSettings(defaultSettings);
    localStorage.setItem("academy-settings", JSON.stringify(defaultSettings));
    applyAppearanceToDom(defaultSettings.appearance);
    setSavedAt(new Date().toLocaleTimeString());
    setToast("All settings reset to default values.");
  }

  function handleClearData() {
    localStorage.removeItem("academy-settings");
    localStorage.removeItem("academy-backup-history");
    localStorage.removeItem("academy-theme");
    setSettings(defaultSettings);
    applyAppearanceToDom(defaultSettings.appearance);
    setSavedAt("");
    setToast("Local cached application data cleared.");
  }

  function handleLogout() {
    setToast("Signed out of settings session.");
    router.push("/");
  }

  const sidebarItemPadding =
    settings.appearance.sidebarDensity === "compact"
      ? "py-1.5"
      : settings.appearance.sidebarDensity === "spacious"
      ? "py-3.5"
      : "py-2.5";

  const adminFullName =
    `${settings.account.firstName} ${settings.account.lastName}`.trim() ||
    "Administrator";
  const adminInitials =
    `${settings.account.firstName?.[0] ?? ""}${
      settings.account.lastName?.[0] ?? ""
    }`.toUpperCase() || "SA";

  function renderSettings() {
    switch (activeSection) {
      case "general":
        return (
          <GeneralSettings
            settings={settings.general}
            onChange={(field, value) =>
              updateSettings("general", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "academy":
        return (
          <AcademySettings
            settings={settings.academy}
            onChange={(field, value) =>
              updateSettings("academy", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "appearance":
        return (
          <AppearanceSettings
            settings={settings.appearance}
            onChange={(field, value) =>
              updateSettings("appearance", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "notifications":
        return (
          <NotificationSettings
            settings={settings.notifications}
            onChange={(field, value) =>
              updateSettings("notifications", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "security":
        return (
          <SecuritySettings
            settings={settings.security}
            onChange={(field, value) =>
              updateSettings("security", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "account":
        return (
          <AccountSettings
            settings={settings.account}
            onChange={(field, value) =>
              updateSettings("account", field, value)
            }
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "backup":
        return (
          <BackupSettings
            settings={settings.backup}
            allSettings={settings}
            onChange={(field, value) =>
              updateSettings("backup", field, value)
            }
            onImportSettings={handleImportSettings}
            onSave={() => handleSave()}
            saving={saving}
          />
        );

      case "danger":
        return (
          <DangerZone
            onResetSettings={handleResetSettings}
            onClearData={handleClearData}
            onLogout={handleLogout}
          />
        );

      default:
        return null;
    }
  }

  return (
    <div className="text-white">
      <div className="flex min-h-[calc(100vh-72px)]">
        {/* ======================================================
            SETTINGS SIDEBAR (ONLY SIDEBAR ON SETTINGS PAGE)
        ====================================================== */}
        <aside className="hidden w-[280px] shrink-0 border-r border-slate-800/80 bg-[#020817] lg:flex lg:flex-col">
          {/* BRAND + BACK */}
          <div className="border-b border-slate-800/70 px-6 py-5">
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/[0.16] hover:text-white"
            >
              <ArrowLeft size={13} />
              Back to Dashboard
            </Link>

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-400">
              Configuration
            </p>
            <h2 className="mt-1.5 text-lg font-bold text-white">
              System Settings
            </h2>
            {savedAt && (
              <p className="mt-1.5 text-xs text-slate-500">
                Last saved {savedAt}
              </p>
            )}
          </div>

          {/* SIDEBAR NAVIGATION */}
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {sidebarGroups.map((group) => (
              <div key={group.title} className="mb-6">
                <div className="mb-3 px-1">
                  <p className="text-[12px] font-medium tracking-[0.12em] text-blue-400">
                    {group.title}
                  </p>
                </div>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        className={`group relative flex w-full items-center gap-3 rounded-xl px-2 ${sidebarItemPadding} text-left transition-all duration-200 ${
                          active
                            ? "border border-blue-500/80 bg-blue-600/20 shadow-[0_0_20px_rgba(37,99,235,0.10)]"
                            : "border border-transparent hover:bg-slate-900/60"
                        }`}
                      >
                        {active && (
                          <span className="absolute -left-[1px] bottom-2 top-2 w-[2px] rounded-full bg-blue-400" />
                        )}

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${
                            active
                              ? "bg-blue-600/20 text-blue-400"
                              : "bg-slate-900/80 text-slate-400 group-hover:text-slate-200"
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              active ? "text-white" : "text-slate-200"
                            }`}
                          >
                            {item.label}
                          </p>
                          <p
                            className={`mt-1 truncate text-[11px] ${
                              active ? "text-blue-200/80" : "text-slate-500"
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>

                        {active && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* DANGER ZONE */}
            <div className="mt-2">
              <div className="mb-3 px-1">
                <p className="text-[12px] font-medium tracking-[0.12em] text-red-400">
                  DANGER ZONE
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection("danger")}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-2 ${sidebarItemPadding} text-left transition ${
                  activeSection === "danger"
                    ? "border border-red-500/60 bg-red-500/10"
                    : "border border-transparent hover:bg-red-500/5"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    activeSection === "danger"
                      ? "bg-red-500/15 text-red-400"
                      : "bg-slate-900/80 text-red-400"
                  }`}
                >
                  <AlertTriangle className="h-[18px] w-[18px]" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-200">
                    Danger Zone
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Sensitive system actions
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* HELP CARD */}
          <div className="border-t border-slate-800/70 p-5">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 shadow-[0_0_30px_rgba(37,99,235,0.04)]">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400">
                  <CircleHelp className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    Need Help?
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">
                    View setup guides, shortcuts, and backup tips.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-blue-600/20 text-xs font-medium text-blue-100 transition hover:bg-blue-600/30"
              >
                Help Center
              </button>
            </div>
          </div>
        </aside>

        {/* ======================================================
            MAIN AREA
        ====================================================== */}
        <main className="min-w-0 flex-1">
          {/* TOP HEADER */}
          <header className="border-b border-slate-800/70 bg-[#020817]">
            <div className="flex min-h-[110px] items-center justify-between gap-6 px-6 py-5 xl:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 shadow-[0_0_30px_rgba(37,99,235,0.12)]">
                  <Settings2 className="h-7 w-7 text-blue-400" />
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">
                    Settings
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">
                    Manage your academy system preferences and configuration.
                  </p>
                </div>
              </div>

              <div className="hidden items-center gap-4 xl:flex">
                {/* Live System Status */}
                <div className="flex h-[68px] min-w-[290px] items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/25 px-5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      health?.status === "degraded"
                        ? "bg-amber-500/10"
                        : "bg-emerald-500/10"
                    }`}
                  >
                    <span
                      className={`h-3 w-3 rounded-full ${
                        health?.status === "degraded"
                          ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]"
                          : "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-[11px] text-blue-400">System Status</p>
                    <p
                      className={`mt-0.5 text-sm font-medium ${
                        health?.status === "degraded"
                          ? "text-amber-300"
                          : "text-emerald-400"
                      }`}
                    >
                      {health?.status === "degraded"
                        ? "Database Check Warning"
                        : "All Systems Operational"}
                    </p>
                    {health && (
                      <p className="text-[10px] text-slate-500">
                        {health.counts.students} students · {health.latencyMs}ms
                      </p>
                    )}
                  </div>
                </div>

                {/* Administrator Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAdminMenuOpen((prev) => !prev)}
                    className="flex h-[68px] min-w-[230px] items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/25 px-4 text-left transition hover:border-slate-700"
                  >
                    {settings.account.avatar ? (
                      <img
                        src={settings.account.avatar}
                        alt={adminFullName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-xs font-bold text-white shadow-[0_0_18px_rgba(59,130,246,0.2)]">
                        {adminInitials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {adminFullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Super Admin
                      </p>
                    </div>

                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </button>

                  {adminMenuOpen && (
                    <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-1.5 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSection("account");
                          setAdminMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-slate-900 hover:text-white"
                      >
                        <UserCircle size={14} />
                        Account Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSection("security");
                          setAdminMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-slate-900 hover:text-white"
                      >
                        <ShieldCheck size={14} />
                        Security Settings
                      </button>
                      <Link
                        href="/dashboard"
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-300 hover:bg-slate-900 hover:text-white"
                      >
                        <ArrowLeft size={14} />
                        Back to Dashboard
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile / Tablet Section Switcher */}
            <div className="flex gap-2 overflow-x-auto border-t border-slate-800/60 px-6 py-3 lg:hidden">
              {sidebarGroups
                .flatMap((g) => g.items)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      activeSection === item.id
                        ? "border-blue-500/60 bg-blue-600/20 text-white"
                        : "border-slate-800 bg-slate-900/60 text-slate-400"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => setActiveSection("danger")}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  activeSection === "danger"
                    ? "border-red-500/60 bg-red-500/15 text-red-300"
                    : "border-slate-800 bg-slate-900/60 text-red-400"
                }`}
              >
                Danger Zone
              </button>
            </div>
          </header>

          {/* TOAST BANNER */}
          {toast && (
            <div className="mx-auto mt-5 max-w-[1195px] px-6 xl:px-8">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} />
                  {toast}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* CONTENT */}
          <section className="px-6 py-6 xl:px-8">
            <div className="mx-auto w-full max-w-[1195px]">
              {renderSettings()}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="px-6 pb-8 pt-4 text-center">
            <p className="text-xs text-slate-500">
              © 2026 {settings.academy.name || "Academy Management System"}. All
              rights reserved.
            </p>
          </footer>
        </main>
      </div>

      {/* HELP CENTER MODAL */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-950 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                  <CircleHelp size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Help Center & Shortcuts
                  </h3>
                  <p className="text-xs text-slate-400">
                    Quick reference for Academy Management System
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-300">
              <div className="rounded-xl border border-white/[0.06] bg-slate-900/50 p-3.5">
                <p className="font-semibold text-white">Global Search</p>
                <p className="mt-1 text-slate-400">
                  Press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-white">Ctrl</kbd> +{" "}
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-white">K</kbd> anytime to search students, fees, or notes.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-slate-900/50 p-3.5">
                <p className="font-semibold text-white">Database Backups</p>
                <p className="mt-1 text-slate-400">
                  Use the <strong>Backup</strong> tab to export a full JSON snapshot of students, fees, attendance, results, and settings.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-slate-900/50 p-3.5">
                <p className="font-semibold text-white">Admission & Fee Rules</p>
                <p className="mt-1 text-slate-400">
                  Fee records only appear starting from each student&apos;s admission month onward.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
