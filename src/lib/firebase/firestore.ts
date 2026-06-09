import type { Firestore } from "firebase/firestore";

import { firestoreDatabase } from "@/lib/firebase/firebase";

export { firestoreDatabase as db };
export type { Firestore };
