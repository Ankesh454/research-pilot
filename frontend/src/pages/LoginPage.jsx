import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/formatters";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Tooltip from "../components/ui/Tooltip";
import {
  EyeIcon,
  EyeOffIcon,
  LogoIcon,
  MoonIcon,
  SunIcon,
} from "../components/ui/Icons";

export default function LoginPage() {
  const { isAuthenticated, isLoading: authLoading, login } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/workspace" replace />;
  }

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!password) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      showToast({
        type: "success",
        title: "Welcome back",
        message: "Signed in to ResearchAI.",
      });
      const redirectTo = location.state?.from || "/workspace";
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Invalid email or password."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-dvh w-full bg-[var(--bg-primary)] text-[var(--text-primary)] lg:grid-cols-2">
      {/* Left Ambient Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[var(--border-subtle)] bg-[#070710] p-12 text-[#f4f4f8] lg:flex">
        <div className="pointer-events-none absolute inset-0">
          <div className="bg-ambient-dots absolute top-1/2 left-1/2 h-[420px] w-[480px] -translate-x-1/2 -translate-y-1/2 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]" />
          <div className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/15 blur-3xl" />
        </div>

        <Link to="/" className="relative z-10 flex items-center gap-2.5 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
            <LogoIcon className="h-4 w-4" />
          </span>
          <span className="text-lg tracking-tight">ResearchAI</span>
        </Link>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="ai-orb animate-orb-float h-16 w-16 rounded-full" />
          <h2 className="text-[34px] leading-tight font-semibold tracking-tight text-white">
            Your Research Starts Here.
          </h2>
          <p className="text-base leading-relaxed text-[#a6a6b5]">
            Return to your indexed PDFs, scoped conversations, and grounded page-level citations.
          </p>
        </div>

        <p className="relative z-10 text-[13px] text-[#858598]">
          HTTP-only cookie authentication · Private per-user paper library
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex flex-col items-center justify-center px-5 py-12 sm:px-10">
        <div className="absolute top-5 right-5">
          <Tooltip
            label={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
            position="bottom"
          >
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle color theme"
              className="rounded-xl p-2.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              {resolvedTheme === "dark" ? (
                <SunIcon className="h-4 w-4" />
              ) : (
                <MoonIcon className="h-4 w-4" />
              )}
            </button>
          </Tooltip>
        </div>

        <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-2xl sm:p-10">
          <div className="mb-7 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2.5 font-semibold">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/30 bg-[var(--accent-soft)] text-[var(--accent)]">
                <LogoIcon className="h-4 w-4" />
              </span>
              <span className="text-lg">ResearchAI</span>
            </Link>
          </div>

          <h1 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)]">
            Sign in
          </h1>
          <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
            Enter your credentials to access your workspace.
          </p>

          {formError && (
            <div
              className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-[var(--error)]"
              role="alert"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <Input
              id="login-email"
              type="email"
              label="Email address"
              placeholder="researcher@university.edu"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              error={errors.email}
              disabled={isSubmitting}
            />

            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
              }}
              error={errors.password}
              disabled={isSubmitting}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              }
            />

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
