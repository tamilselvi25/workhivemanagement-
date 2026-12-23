import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService, tokenStorage } from '../services';
import type { AuthUser, UserProfile, UserRole } from '../types';

const USER_KEY = 'workhive_user';

export function getRoleHomeRoute(role?: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'HR':
      return '/hr';
    case 'DIRECTOR':
      return '/director';
    case 'MANAGER':
      return '/manager';
    case 'EMPLOYEE':
      return '/employee';
    default:
      return '/login';
  }
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!tokenStorage.getAccess());

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!tokenStorage.getAccess()) {
      setIsLoading(false);
      return;
    }
    try {
      const p = await authService.getMyProfile();
      setProfile(p);
      setUser((prev) => {
        if (!prev) return prev;
        const updated: AuthUser = {
          ...prev,
          full_name: p.full_name,
          role: p.role,
          email: p.email,
          profile_photo: p.profile_photo,
          designation: p.designation,
        };
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch {
      // If refresh also fails, apiClient emits session-expired
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tokenStorage.getAccess()) {
      refreshProfile();
    } else {
      setIsLoading(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    const onExpired = () => {
      logout();
    };
    window.addEventListener('workhive:session-expired', onExpired);
    return () => window.removeEventListener('workhive:session-expired', onExpired);
  }, [logout]);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const res = await authService.login({ email, password });
    tokenStorage.setTokens(res.access, res.refresh);
    const authUser: AuthUser = {
      user_id: res.user_id,
      full_name: res.full_name,
      role: res.role,
      email: res.email,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
    setUser(authUser);

    try {
      const p = await authService.getMyProfile();
      setProfile(p);
      const enriched: AuthUser = {
        ...authUser,
        profile_photo: p.profile_photo,
        designation: p.designation,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(enriched));
      setUser(enriched);
      return enriched;
    } catch {
      return authUser;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: !!user && !!tokenStorage.getAccess(),
        isLoading,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
