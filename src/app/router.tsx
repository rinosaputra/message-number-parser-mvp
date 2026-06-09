import { createBrowserRouter } from "react-router-dom";

import { ProtectedRoute } from "@/app/protected-route";
import { PublicOnlyRoute } from "@/app/public-only-route";
import { RootRedirect } from "@/app/root-redirect";
import { ProtectedLayout } from "@/components/layouts";
import { LoginPage } from "@/pages/login-page";
import { RegisterPage } from "@/pages/register-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { NewParsingPage } from "@/pages/new-parsing-page";
import { HistoryPage } from "@/pages/history-page";

const historyPlaceholder = <div className="text-muted-foreground text-sm">Coming soon.</div>;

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
    element: (
      <ProtectedRoute>
        <ProtectedLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />,
      },
      {
        path: "/parsing/new",
        element: <NewParsingPage />,
      },
      {
        path: "/history",
        element: <HistoryPage />,
      },
      {
        path: "/history/:parsingId",
        element: historyPlaceholder,
      },
    ],
  },
]);

export { router };
