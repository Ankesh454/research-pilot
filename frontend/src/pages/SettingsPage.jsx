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
  { id: "light", label: "Light", description: "Warm editorial daylight", icon: SunIcon },
  { id: "dark", label: "Dark", description: "Low-glare charcoal theme", icon: MoonIcon },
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
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between px-5 sm:px-8">
          <Link to="/workspace" className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-[15.5px] font-semibold tracking-tight">Research Pilot</span>
          </Link>

          <div className="flex items-center gap-2">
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

      <main className="animate-fade-in-up mx-auto max-w-[1040px] space-y-6 px-5 py-10 sm:px-8">
        <div>
          <h1 className="font-serif-display text-[42px] leading-[1.08] text-[var(--text-primary)] sm:text-[50px]">
            Settings
          </h1>
          <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
            Manage your account information, theme preference, and active session.
          </p>
        </div>

        {/* Account Profile */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
            Account Information
          </h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-3">
            <div>
              <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Name
              </dt>
              <dd className="mt-1.5 text-[15px] font-medium text-[var(--text-primary)]">
                {user?.name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Email
              </dt>
              <dd className="mt-1.5 text-[15px] font-medium text-[var(--text-primary)] break-all">
                {user?.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Role
              </dt>
              <dd className="mt-1.5 inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[12.5px] font-medium capitalize text-[var(--text-secondary)]">
                {user?.role || "user"}
              </dd>
            </div>
          </dl>
        </section>

        {/* Appearance */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
            Appearance
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
            Your theme preference is saved locally on this browser.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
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
                      ? "border-[var(--text-primary)] bg-[var(--accent-blue)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-[14.5px] font-semibold">{option.label}</p>
                    <p className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Session */}
        <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              Session
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
              Sign out of Research Pilot and clear your authentication cookie.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout} isLoading={isLoggingOut}>
            <LogoutIcon className="h-4 w-4" />
            <span>Sign out</span>
          </Button>
        </section>
      </main>
    </div>
  );
}
