import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { auth } from "@/lib/firebase/firebase-auth";
import { type AuthState, AuthContext } from "@/features/auth/lib/auth-context";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });
  const subscriptionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current();
      subscriptionRef.current = null;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setState({
        user: nextUser,
        isLoading: false,
        isAuthenticated: nextUser !== null,
      });
    });

    subscriptionRef.current = unsubscribe;

    return () => {
      unsubscribe();
      subscriptionRef.current = null;
    };
  }, []);

  const value = useMemo<AuthState>(() => state, [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
