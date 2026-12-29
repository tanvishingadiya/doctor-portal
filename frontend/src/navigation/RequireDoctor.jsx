import { useSyncExternalStore } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { authStore } from "../services/store/authStore";
import { useAuthSession } from "../services/auth/auth.queries";

const DOCTOR_ROLE_ID = 2;
const SIGN_IN_PATH = "/auth/doctor-signin";

export default function RequireDoctor() {
  const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null);
  const queryClient = useQueryClient();
  const query = useAuthSession(session?.sessionId, { enabled: Boolean(session?.token) });

  if (!session?.token) return <Navigate to={SIGN_IN_PATH} replace />;
  if (query.isLoading) return <div role="status" className="p-6">Verifying your doctor session…</div>;

  if (query.error?.response?.status === 401) {
    authStore.clearSession();
    queryClient.removeQueries({ queryKey: ["auth", "session"] });
    return <Navigate to={SIGN_IN_PATH} replace />;
  }

  if (query.error?.response?.status === 403 || (!query.isError && query.data?.data?.roleId !== DOCTOR_ROLE_ID)) {
    return (
      <div role="alert" className="p-6">
        This account does not have access to the Doctor portal. Please sign in with a doctor account.
        <button
          type="button"
          className="ml-2 underline"
          onClick={() => { authStore.clearSession(); queryClient.clear(); }}
        >
          Sign out
        </button>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="p-6">
        Unable to verify your doctor session. Check your connection and retry.
        <button type="button" className="ml-2 underline" onClick={() => query.refetch()}>Retry</button>
      </div>
    );
  }

  return <Outlet />;
}
