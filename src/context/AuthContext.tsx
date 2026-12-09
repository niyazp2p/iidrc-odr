"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  apiFetch,
  refreshAccessToken,
  registerAuthListeners,
  setInMemoryAccessToken,
} from "@/lib/api";
import type {
  LoginRequest,
  TokenResponse,
  UserProfileBrief,
} from "@/types/api";

const PORTAL_SESSION_COOKIE = "iidrc_portal_session";

function setPortalEdgeCookie(active: boolean) {
  if (typeof document === "undefined") return;
  if (active) {
    document.cookie = `${PORTAL_SESSION_COOKIE}=1; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Strict`;
  } else {
    document.cookie = `${PORTAL_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Strict`;
  }
}

interface AuthContextValue {
  user: UserProfileBrief | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<UserProfileBrief>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  hasPermission: (permissionKey: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfileBrief | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleSessionRefreshed = useCallback((data: TokenResponse) => {
    setInMemoryAccessToken(data.access_token);
    setPortalEdgeCookie(true);
    setUser(data.user);
  }, []);

  const handleSessionExpired = useCallback(() => {
    setInMemoryAccessToken(null);
    setPortalEdgeCookie(false);
    setUser(null);
  }, []);

  useEffect(() => {
    registerAuthListeners({
      onRefreshed: handleSessionRefreshed,
      onExpired: handleSessionExpired,
    });
  }, [handleSessionRefreshed, handleSessionExpired]);

  useEffect(() => {
    let isMounted = true;

    async function bootstrapSession() {
      try {
        const token = await refreshAccessToken();
        if (!token && isMounted) {
          setPortalEdgeCookie(false);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    bootstrapSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<UserProfileBrief> => {
      const data = await apiFetch<TokenResponse>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(credentials),
      });

      setInMemoryAccessToken(data.access_token);
      setPortalEdgeCookie(true);
      setUser(data.user);
      return data.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", {
        method: "POST",
      });
    } catch {
      // Clear local session even if token already expired
    } finally {
      setInMemoryAccessToken(null);
      setPortalEdgeCookie(false);
      setUser(null);
      router.replace("/login");
    }
  }, [router]);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    const token = await refreshAccessToken();
    return Boolean(token);
  }, []);

  const hasPermission = useCallback(
    (permissionKey: string): boolean => {
      if (!user) return false;
      if (user.role === "SUPERADMIN") return true;
      return user.permissions.includes(permissionKey);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      refreshSession,
      hasPermission,
    }),
    [user, isLoading, login, logout, refreshSession, hasPermission]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}