import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  setPersistence,
  signInWithEmailAndPassword,
} from "firebase/auth";

import { auth } from "@/lib/firebase/firebase-auth";

export type RegisterArgs = {
  email: string;
  password: string;
};

export type LoginArgs = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export async function registerWithEmail({ email, password }: RegisterArgs): Promise<void> {
  await createUserWithEmailAndPassword(auth, email, password);
}

export async function loginWithEmail({ email, password, rememberMe }: LoginArgs): Promise<void> {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  await signInWithEmailAndPassword(auth, email, password);
}
