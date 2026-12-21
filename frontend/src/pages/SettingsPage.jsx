import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import Button from "../components/ui/Button";
import {
  LogoIcon,
  LogoutIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "../components/ui/Icons";

const THEME_OPTIONS = [
  { id: "dark", label: "Dark", description: "Deep midnight workspace", icon: MoonIcon },
  { id: "light", label: "Light", description: "Bright clean surfaces", icon: SunIcon },
  { id: "system", label: "System", description: "Match your OS setting", icon: MonitorIcon },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      showToast({
        type: "info",
        title: "Signed out",
        message: "You have been logged out.",
      });
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/90 backdrop-blur-xl">
        <div className="flex h-16 w-full items-center justify-between px-4 sm:px-8">
          <Link to="/workspace" className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/30 bg-[var(--accent-soft)] text-[var(--accent)]">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">ResearchAI</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link to="/documents">
              <Button variant="ghost" size="sm">
                My Documents
              </Button>
            </Link>
            <Link to="/workspace">
              <Button variant="outline" size="sm">
                Back to Workspace
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="animate-fade-in-up mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-8">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-[32px]">
            Settings
          </h1>
          <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
            View your account information, choose your appearance, and manage your session.
          </p>
        </div>

        {/* Account Profile */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Account Information
          </h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Name
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--text-primary)]">
                {user?.name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Email
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--text-primary)] break-all">
                {user?.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Role
              </dt>
              <dd className="mt-1.5 inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-sm font-medium capitalize text-[var(--text-secondary)]">
                {user?.role || "user"}
              </dd>
            </div>
          </dl>
        </section>

        {/* Appearance */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Appearance
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your theme preference is saved locally on this browser.
          </p>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-3">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTheme(option.id)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-violet-400 bg-[var(--accent-soft)] text-[var(--text-primary)] ring-1 ring-violet-400/30"
                      : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      isSelected ? "text-[var(--accent)]" : ""
                    }`}
                  />
                  <div>
                    <p className="text-[15px] font-semibold">{option.label}</p>
                    <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Session / Logout */}
        <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Session
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Sign out of ResearchAI and clear your authentication cookie.
            </p>
          </div>
          <Button variant="danger" onClick={handleLogout} isLoading={isLoggingOut}>
            <LogoutIcon className="h-4 w-4" />
            <span>Sign out</span>
          </Button>
        </section>
      </main>
    </div>
  );
}
