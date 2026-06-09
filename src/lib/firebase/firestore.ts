import { type Firestore, getFirestore } from "firebase/firestore";

import { firebaseApp } from "@/lib/firebase/firebase";

export const db: Firestore = getFirestore(firebaseApp);
