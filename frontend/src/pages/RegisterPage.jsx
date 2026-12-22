import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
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
  FileTextIcon,
  LogoIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
} from "../components/ui/Icons";

export default function RegisterPage() {
  const { isAuthenticated, isLoading: authLoading, register } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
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
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.name = "Full name is required";
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = "Name must be between 2 and 100 characters";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email is required";
    } else if (
      trimmedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!password) {
      nextErrors.password = "Password is required";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters";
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
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      showToast({
        type: "success",
        title: "Account created",
        message: "Please sign in with your new credentials.",
      });
      navigate("/login", { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to create account."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-dvh w-full bg-[var(--bg-primary)] text-[var(--text-primary)] lg:grid-cols-2">
      {/* Left Editorial Pastel Panel */}
      <div className="rp-pastel-hero relative hidden flex-col justify-between border-r border-[var(--border-subtle)] p-12 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 text-[var(--text-primary)]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
            <LogoIcon className="h-4 w-4" />
          </span>
          <span className="text-[16px] font-semibold tracking-tight">Research Pilot</span>
        </Link>

        <div className="max-w-md space-y-6">
          <h2 className="font-serif-display text-[48px] leading-[1.06] text-[var(--text-primary)]">
            A smarter way to research.
          </h2>
          <p className="text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
            Upload PDFs once, ask cross-document questions, and inspect exact passages with page-level attribution.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-3.5 shadow-[var(--shadow-soft)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-lavender)] text-[var(--accent-lavender-text)]">
                <FileTextIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                  PDFs up to 10 MiB
                </p>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Automatic page parsing and indexing
                </p>
              </div>
            </div>
            <div className="ml-6 flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-3.5 shadow-[var(--shadow-soft)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-blue)] text-[var(--accent-blue-text)]">
                <SparklesIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                  Multi-paper Conversations
                </p>
                <p className="text-[12px] text-[var(--text-muted)]">
                  Saved history with source excerpts
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[12.5px] text-[var(--text-muted)]">
          Private per-user storage · Secure cookie sessions
        </p>
      </div>

      {/* Right Minimal Form Panel */}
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
              className="rounded-full p-2.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              {resolvedTheme === "dark" ? (
                <SunIcon className="h-4 w-4" />
              ) : (
                <MoonIcon className="h-4 w-4" />
              )}
            </button>
          </Tooltip>
        </div>

        <div className="animate-fade-in-up w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[var(--text-primary)]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
                <LogoIcon className="h-4 w-4" />
              </span>
              <span className="text-[16px] font-semibold tracking-tight">Research Pilot</span>
            </Link>
          </div>

          <h1 className="font-serif-display text-[40px] leading-tight text-[var(--text-primary)]">
            Create your account
          </h1>
          <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
            Start organizing and querying your research papers.
          </p>

          {formError && (
            <div
              className="mt-5 rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-[13.5px] text-[var(--error)]"
              role="alert"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <Input
              id="register-name"
              type="text"
              label="Full name"
              placeholder="Ada Lovelace"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              error={errors.name}
              disabled={isSubmitting}
            />

            <Input
              id="register-email"
              type="email"
              label="Email address"
              placeholder="ada@university.edu"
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
              id="register-password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
              }}
              error={errors.password}
              helperText="Minimum 8 characters"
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

            <Button type="submit" className="mt-2 w-full" size="lg" isLoading={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="mt-7 text-center text-[14px] text-[var(--text-secondary)]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[var(--text-primary)] underline underline-offset-4 hover:opacity-80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
