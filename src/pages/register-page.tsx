import { Link, useNavigate } from "react-router-dom";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterForm } from "@/features/auth/components/register-form";

export function RegisterPage() {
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
              Create your Message Number Parser account
            </CardTitle>
            <CardDescription className="text-base">
              Register once, then paste, parse, and save locally.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <RegisterForm
            onSuccess={() => navigate("/dashboard", { replace: true })}
            onError={() => {
              /* displayed inline */
            }}
          />
          <p className="text-muted-foreground mt-6 text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-card-foreground font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
