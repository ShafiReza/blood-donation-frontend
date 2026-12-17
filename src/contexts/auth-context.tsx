'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';
import { tokenStore, UNAUTHORIZED_EVENT } from '@/lib/api';
import { sessionService, userService } from '@/services';
import type { User } from '@/types';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  image?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: User) => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  /** Restores the session on every page load: stored JWT first, then the Better Auth cookie as fallback. */
  const bootstrap = useCallback(async () => {
    try {
      if (tokenStore.get()) {
        try {
          setUser(await userService.me());
          return;
        } catch {
          tokenStore.clear();
        }
      }
      const { token, user: u } = await sessionService.token();
      tokenStore.set(token);
      setUser(u);
    } catch {
      tokenStore.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void bootstrap();
    const onUnauthorized = () => {
      tokenStore.clear();
      setUser(null);
      queryClient.clear();
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [bootstrap, queryClient]);

  const issueToken = useCallback(async () => {
    const { token, user: u } = await sessionService.token();
    tokenStore.set(token);
    setUser(u);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message ?? 'Invalid email or password');
      await issueToken();
    },
    [issueToken],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const { error } = await authClient.signUp.email({
        name: input.name,
        email: input.email,
        password: input.password,
        image: input.image,
        bloodGroup: input.bloodGroup,
        district: input.district,
        upazila: input.upazila,
      });
      if (error) throw new Error(error.message ?? 'Could not create your account');
      await issueToken();
    },
    [issueToken],
  );

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      tokenStore.clear();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const refresh = useCallback(async () => {
    setUser(await userService.me());
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser, refresh }),
    [user, loading, login, register, logout, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
