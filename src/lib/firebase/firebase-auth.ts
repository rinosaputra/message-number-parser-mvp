import { type Auth, getAuth } from "firebase/auth";

import { firebaseApp } from "@/lib/firebase/firebase";

export const auth: Auth = getAuth(firebaseApp);
