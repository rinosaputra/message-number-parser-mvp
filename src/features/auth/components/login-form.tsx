import { useState, type FormEvent } from "react";

import { Eye, EyeSlash } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginWithEmail } from "@/features/auth/lib/auth-actions";
import { mapAuthError, type AuthErrorLike } from "@/features/auth/lib/auth-errors";

type LoginFormProps = {
  onSuccess: () => void;
  onError: (error: AuthErrorLike) => void;
};

export function LoginForm({ onSuccess, onError }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await loginWithEmail({ email, password, rememberMe });
      onSuccess();
    } catch (err) {
      const authError: AuthErrorLike = {
        code: (err as Error).name || "unknown",
        message: mapAuthError(err as AuthErrorLike),
      };
      setError(authError.message);
      onError(authError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-1">
        <Label htmlFor="email" className="leading-5">
          Email address
        </Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="password" className="leading-5">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={isPasswordVisible ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-9"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsPasswordVisible((v) => !v)}
            className="text-muted-foreground absolute inset-y-0 right-0 rounded-l-none hover:bg-transparent"
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          >
            {isPasswordVisible ? <EyeSlash /> : <Eye />}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-3">
          <Checkbox
            id="rememberMe"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
            className="size-5"
          />
          <Label htmlFor="rememberMe" className="text-muted-foreground">
            Remember me
          </Label>
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-sm"
        >
          {error}
        </div>
      )}

      <Button disabled={isSubmitting} className="w-full" type="submit">
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
