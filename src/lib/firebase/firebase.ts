import { type FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";

import { loadFirebaseEnv } from "@/lib/firebase/firebase-env";

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(loadFirebaseEnv());
