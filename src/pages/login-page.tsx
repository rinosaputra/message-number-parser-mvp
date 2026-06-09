import { Link, useNavigate } from "react-router-dom";

import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center p-6">
      <LoginForm
        onSuccess={() => navigate("/dashboard", { replace: true })}
        onError={() => {
          /* displayed inline */
        }}
      />
      <p className="text-muted-foreground mt-4 text-center text-sm">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-foreground font-medium underline-offset-4 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
