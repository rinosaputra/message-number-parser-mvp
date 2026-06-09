type AuthErrorCode =
  | "auth/user-not-found"
  | "auth/invalid-credential"
  | "auth/weak-password"
  | "auth/email-already-in-use"
  | "auth/invalid-email"
  | "auth/too-many-requests"
  | "auth/network-request-failed"
  | "auth/operation-not-allowed"
  | "auth/invalid-api-key";

const ERROR_MAP: Readonly<Record<AuthErrorCode, string>> = {
  "auth/user-not-found": "No account found for that email address.",
  "auth/invalid-credential": "Incorrect email or password. Please try again.",
  "auth/weak-password": "The password is too short. Please choose a longer one.",
  "auth/email-already-in-use": "An account with that email already exists.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Unable to reach the server. Check your connection.",
  "auth/operation-not-allowed": "This sign-in method isn't enabled yet. Contact support.",
  "auth/invalid-api-key": "Server misconfiguration. Contact support.",
} as const;

export type AuthErrorLike = {
  code: string;
  message: string;
};

export function mapAuthError(error: AuthErrorLike): string {
  return (ERROR_MAP as Readonly<Record<string, string>>)[error.code] ?? error.message;
}
