import { createBrowserRouter } from "react-router-dom";

import { ProtectedRoute } from "@/app/protected-route";
import { PublicOnlyRoute } from "@/app/public-only-route";
import { RootRedirect } from "@/app/root-redirect";
import { LoginPage } from "@/pages/login-page";
import { RegisterPage } from "@/pages/register-page";
import { DashboardPage } from "@/pages/dashboard-page";

const placeholder = <div className="text-muted-foreground p-4 text-sm">Coming soon.</div>;

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootRedirect />,
  },
  {
    path: "/login",
    element: (
      <PublicOnlyRoute>
        <LoginPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <PublicOnlyRoute>
        <RegisterPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/parsing/new",
    element: <ProtectedRoute>{placeholder}</ProtectedRoute>,
  },
  {
    path: "/history",
    element: <ProtectedRoute>{placeholder}</ProtectedRoute>,
  },
  {
    path: "/history/:parsingId",
    element: <ProtectedRoute>{placeholder}</ProtectedRoute>,
  },
]);

export { router };
