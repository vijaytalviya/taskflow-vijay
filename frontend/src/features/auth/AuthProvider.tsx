import { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, logout as logoutRequest } from "../../lib/api";
import { writeStoredToken } from "../../lib/auth-storage";
import { AuthResponse } from "../../lib/types";

type AuthContextValue = {
  auth: AuthResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (value: AuthResponse) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function bootstrapAuth() {
      try {
        const session = await fetchCurrentUser();

        if (isMounted) {
          setAuth(session);
        }
      } catch {
        if (isMounted) {
          writeStoredToken(null);
          setAuth(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    bootstrapAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        isAuthenticated: Boolean(auth?.user),
        isLoading,
        login: (value) => {
          writeStoredToken(value.token ?? null);
          setAuth(value);
        },
        logout: async () => {
          try {
            await logoutRequest();
          } finally {
            writeStoredToken(null);
            setAuth(null);
          }
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
