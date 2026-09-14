import { Navigate, Outlet } from "react-router-dom";

import { useAuthStore } from "../store/authStore";
import {
  isApprovedProvider,
  isPendingProvider,
} from "../utils/roles";

interface RoleRouteProps {
  allowedRoles: Array<
    "customer" | "provider" | "admin" | "super_admin"
  >;
  requireApprovedProvider?: boolean;
}

export default function RoleRoute({
  allowedRoles,
  requireApprovedProvider = false,
}: RoleRouteProps) {
  const user = useAuthStore(
    (state) => state.user,
  );

  const isLoading = useAuthStore(
    (state) => state.isLoading,
  );

  if (isLoading || !user) {
    return <div>Loading...</div>;
  }

  const hasAllowedRole = allowedRoles.some(
    (role) => user.roles.includes(role),
  );

  if (!hasAllowedRole) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  if (requireApprovedProvider) {
    if (isApprovedProvider(user)) {
      return <Outlet />;
    }

    if (isPendingProvider(user)) {
      return (
        <Navigate
          to="/provider/status"
          replace
        />
      );
    }

    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
}