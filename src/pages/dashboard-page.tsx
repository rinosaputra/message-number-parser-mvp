import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Signed in as <span className="text-foreground font-medium">{user?.email}</span>.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create a new parsing</CardTitle>
            <CardDescription>
              Paste a raw message, run the parser, and review the extracted numbers locally.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Drafts are stored in your browser until you are ready to save the result to history.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild>
              <Link to="/parsing/new">New Parsing</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>Review past parsings once history sync is enabled.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              History is read-only in this MVP. Sign in on the same device to keep working between
              sessions.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild variant="outline" disabled>
              <Link to="/history" aria-disabled>
                View History
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
