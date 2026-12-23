import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../ui/Loader";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, authStatus, refreshUser } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-primary)]">
        <Loader size="lg" label="Restoring your research session..." />
      </div>
    );
  }

  if (authStatus === "unavailable") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <p>Could not verify your session. Check your connection and try again.</p>
        <button type="button" onClick={refreshUser} className="rounded-lg border px-4 py-2">Retry</button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
