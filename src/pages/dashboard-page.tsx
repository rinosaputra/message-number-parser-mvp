import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useLogout } from "@/features/auth/hooks/use-logout";

export function DashboardPage() {
  const { user } = useAuth();
  const logout = useLogout();

  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted-foreground text-sm">
        Signed in as <span className="text-foreground font-medium">{user?.email}</span>.
      </p>
      <div className="flex gap-2">
        <Link to="/parsing/new" className="text-sm underline">
          Create New Parsing
        </Link>
        <Link to="/history" className="text-sm underline">
          View History
        </Link>
        <Button variant="destructive" onClick={logout}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
