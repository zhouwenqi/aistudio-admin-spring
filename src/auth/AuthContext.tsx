import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiRequest, getAuthToken, setAuthToken, setOnUnauthorized } from "@/utils/apiClient";

export interface AuthUserProfile {
  id: number;
  username: string;
  realName: string;
  email: string;
  department: string;
  roleId: number;
  roleCode: string;
  roleNameZh: string;
  roleNameEn: string;
  isSuperAdmin: boolean;
  enabled: boolean;
  lastLogin: string | null;
  createdAt: string;
  permissions: string[];
}

export interface RegisterPayload {
  username: string;
  password: string;
  realName: string;
  email?: string;
  department?: string;
}

interface AuthContextValue {
  user: AuthUserProfile | null;
  hasUsers: boolean | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<AuthUserProfile>;
  register: (payload: RegisterPayload) => Promise<{ user: AuthUserProfile; isFirstUser: boolean }>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<AuthUserProfile | null>;
  refreshStatus: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [hasUsers, setHasUsers] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshStatus = useCallback(async () => {
    try {
      const data = await apiRequest<{ hasUsers: boolean }>("/api/auth/status", {
        skipAuthRedirect: true,
      });
      setHasUsers(data.hasUsers);
      return data.hasUsers;
    } catch {
      return true;
    }
  }, []);

  const refreshMe = useCallback(async (): Promise<AuthUserProfile | null> => {
    if (!getAuthToken()) {
      setUser(null);
      return null;
    }
    try {
      const data = await apiRequest<{ user: AuthUserProfile }>("/api/auth/me");
      setUser(data.user);
      return data.user;
    } catch {
      setAuthToken(null);
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      setAuthToken(null);
      setUser(null);
    });
    return () => setOnUnauthorized(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      await refreshStatus();
      if (getAuthToken()) {
        await refreshMe();
      }
      if (!cancelled) {
        setLoading(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [refreshMe, refreshStatus]);

  const login = useCallback(async (username: string, password: string) => {
    const data = await apiRequest<{ token: string; user: AuthUserProfile }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
      skipAuthRedirect: true,
    });
    setAuthToken(data.token);
    setUser(data.user);
    setHasUsers(true);
    return data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await apiRequest<{ token: string; user: AuthUserProfile; isFirstUser: boolean }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
        skipAuthRedirect: true,
      }
    );
    setAuthToken(data.token);
    setUser(data.user);
    setHasUsers(true);
    return { user: data.user, isFirstUser: data.isFirstUser };
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) {
        await apiRequest("/api/auth/logout", {
          method: "POST",
          skipAuthRedirect: true,
        });
      }
    } catch {
      // Ignore network errors on logout and clear local memory state
    } finally {
      setAuthToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        hasUsers,
        loading,
        login,
        register,
        logout,
        refreshMe,
        refreshStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
