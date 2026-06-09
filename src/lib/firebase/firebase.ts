import { type Auth, connectAuthEmulator, getAuth } from "firebase/auth";
import { type FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { type Firestore, connectFirestoreEmulator, getFirestore } from "firebase/firestore";

import { loadFirebaseEnv } from "@/lib/firebase/firebase-env";

const firebaseEnv = loadFirebaseEnv();

export const firebaseApp: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseEnv);

export const firebaseAuth: Auth = getAuth(firebaseApp);
export const firestoreDatabase: Firestore = getFirestore(firebaseApp);

export const AUTH_EMULATOR_URL = "http://127.0.0.1:9099";
export const FIRESTORE_EMULATOR_HOST = "127.0.0.1";
export const FIRESTORE_EMULATOR_PORT = 8080;

let hasConnectedFirebaseEmulators = false;

function shouldConnectFirebaseEmulators(): boolean {
  if (hasConnectedFirebaseEmulators) return false;
  if (!import.meta.env.DEV) return false;
  return import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";
}

export function connectFirebaseEmulatorsIfEnabled(): void {
  if (!shouldConnectFirebaseEmulators()) return;

  connectAuthEmulator(firebaseAuth, AUTH_EMULATOR_URL, { disableWarnings: true });
  connectFirestoreEmulator(firestoreDatabase, FIRESTORE_EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);

  hasConnectedFirebaseEmulators = true;
}
