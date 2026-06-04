import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Profile } from '../types/models';

interface AuthState {
  user: Profile | null;
  session: { access_token: string; refresh_token: string } | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  setUser: (user: Profile | null) => void;
  setSession: (session: { access_token: string; refresh_token: string } | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setSession: (session) => set({ session }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearAuth: () => set({ user: null, session: null, isAuthenticated: false, error: null }),
    }),
    {
      name: 'tanilink-auth-storage',
      partialize: (state) => ({
        session: state.session,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
