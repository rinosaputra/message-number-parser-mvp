import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/features/auth/hooks/use-auth";

type PublicOnlyRouteProps = {
  children: ReactNode;
};

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Restoring your session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
