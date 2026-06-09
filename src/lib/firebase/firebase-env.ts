type FirebaseEnvKey =
  | "VITE_FIREBASE_API_KEY"
  | "VITE_FIREBASE_AUTH_DOMAIN"
  | "VITE_FIREBASE_PROJECT_ID"
  | "VITE_FIREBASE_STORAGE_BUCKET"
  | "VITE_FIREBASE_MESSAGING_SENDER_ID"
  | "VITE_FIREBASE_APP_ID"
  | "VITE_FIREBASE_MEASUREMENT_ID";

export type FirebaseEnv = Readonly<{
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
}>;

export const VITE_FIREBASE_ENV_KEYS: readonly FirebaseEnvKey[] = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
  "VITE_FIREBASE_MEASUREMENT_ID",
] as const;

export class FirebaseEnvError extends Error {
  readonly missingKeys: readonly FirebaseEnvKey[];

  constructor(missingKeys: readonly FirebaseEnvKey[]) {
    super(
      `Missing required Firebase environment variable(s): ${missingKeys.join(
        ", ",
      )}. Copy .env.example to .env.local and fill in the values from your Firebase project.`,
    );
    this.name = "FirebaseEnvError";
    this.missingKeys = missingKeys;
  }
}

export function isFirebaseEnvError(value: unknown): value is FirebaseEnvError {
  return value instanceof FirebaseEnvError;
}

type EnvSource = Record<string, string | undefined>;

function readEnv(source: EnvSource, key: FirebaseEnvKey): string | undefined {
  const raw = source[key];
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function loadFirebaseEnv(source: EnvSource = import.meta.env): FirebaseEnv {
  const missingKeys = VITE_FIREBASE_ENV_KEYS.filter((key) => readEnv(source, key) === undefined);

  if (missingKeys.length > 0) {
    throw new FirebaseEnvError(missingKeys);
  }

  return Object.freeze({
    apiKey: readEnv(source, "VITE_FIREBASE_API_KEY") as string,
    authDomain: readEnv(source, "VITE_FIREBASE_AUTH_DOMAIN") as string,
    projectId: readEnv(source, "VITE_FIREBASE_PROJECT_ID") as string,
    storageBucket: readEnv(source, "VITE_FIREBASE_STORAGE_BUCKET") as string,
    messagingSenderId: readEnv(source, "VITE_FIREBASE_MESSAGING_SENDER_ID") as string,
    appId: readEnv(source, "VITE_FIREBASE_APP_ID") as string,
    measurementId: readEnv(source, "VITE_FIREBASE_MEASUREMENT_ID") as string,
  });
}
