import { Link, useNavigate } from "react-router-dom";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-x-hidden px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md border-none shadow-md">
        <CardHeader className="gap-3">
          <div
            aria-hidden
            className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-md text-base font-semibold"
          >
            M
          </div>
          <div className="space-y-1.5">
            <CardTitle className="text-2xl leading-tight">
              Sign in to Message Number Parser
            </CardTitle>
            <CardDescription className="text-base">
              Parse messages locally. Save results to your private history.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <LoginForm
            onSuccess={() => navigate("/dashboard", { replace: true })}
            onError={() => {
              /* displayed inline */
            }}
          />
          <p className="text-muted-foreground mt-6 text-center text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-card-foreground font-medium hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
