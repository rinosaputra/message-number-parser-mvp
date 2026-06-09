import { Code2Icon, ListIcon, ShieldCheckIcon, ShieldIcon } from "lucide-react";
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

const TRUST_BADGES = [
  { icon: ShieldCheckIcon, text: "Runs Locally" },
  { icon: ShieldIcon, text: "Saved Securely" },
  { icon: Code2Icon, text: "No Manual Data Entry" },
];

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

      <ul aria-label="MVP trust badges" className="flex flex-wrap items-center gap-2">
        {TRUST_BADGES.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="border-border text-muted-foreground inline-flex items-center gap-1.5 rounded-full border bg-transparent px-3 py-1 text-xs font-medium"
          >
            <Icon className="size-3.5" aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code2Icon className="text-muted-foreground size-4" aria-hidden="true" />
              Create a new parsing
            </CardTitle>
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
            <CardTitle className="flex items-center gap-2">
              <ListIcon className="text-muted-foreground size-4" aria-hidden="true" />
              History
            </CardTitle>
            <CardDescription>Review your saved parsings.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              History is read-only in this MVP. Sign in on the same device to keep working between
              sessions.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild variant="outline">
              <Link to="/history">View History</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
