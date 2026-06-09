import { Link, useNavigate } from "react-router-dom";

import { RegisterForm } from "@/features/auth/components/register-form";

export function RegisterPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center p-6">
      <RegisterForm
        onSuccess={() => navigate("/dashboard", { replace: true })}
        onError={() => {
          /* displayed inline */
        }}
      />
      <p className="text-muted-foreground mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-foreground font-medium underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
