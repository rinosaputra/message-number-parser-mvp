import { Navigate } from "react-router-dom";

import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function RootRedirect() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Restoring your session..." />;
  }

  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
}
