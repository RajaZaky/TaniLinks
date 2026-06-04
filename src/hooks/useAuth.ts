import { useEffect, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { signIn as supabaseSignIn, signUp as supabaseSignUp, signOut as supabaseSignOut, getProfile, onAuthStateChange } from '../services/supabase/auth';
import { supabase } from '../config/supabase';
import type { UserRole, BuyerType, Profile } from '../types/models';

// Module-level flags (survive component unmount/remount, reset on full page reload)
let _isRegistering = false;
// Ensures initAuth() only runs ONCE per app lifecycle.
// Multiple useAuth() callers (AuthInit, Sidebar, AuthModal) all share the same module,
// so only the first one actually runs the Supabase session check.
// Without this, a stale initAuth() fetching an old session can overwrite the user
// set by a concurrent login(), causing the wrong dashboard to be shown.
let _initAuthStarted = false;

export function useAuth() {
  const { user, session, isAuthenticated, isLoading, error, setUser, setSession, setLoading, setError, clearAuth } = useAuthStore();

  useEffect(() => {

    const { data: { subscription } } = onAuthStateChange(async (event, sessionData) => {
      if (event === 'SIGNED_IN' && sessionData) {
        // Skip if register() is currently running — it sets the user itself after profile insert
        if (_isRegistering) return;

        const supabaseSession = sessionData as { access_token: string; refresh_token: string; user: { id: string } };
        setSession({
          access_token: supabaseSession.access_token,
          refresh_token: supabaseSession.refresh_token,
        });
        try {
          const profile = await getProfile(supabaseSession.user.id);
          setUser(profile as Profile);
        } catch {
          // Profile may not exist yet during registration race condition — ignore silently
        }
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        clearAuth();
        setLoading(false);
      }
    });

    // Restore existing session on mount.
    // _initAuthStarted ensures this only runs once across ALL useAuth() callers.
    const initAuth = async () => {
      if (_initAuthStarted) {
        setLoading(false);
        return;
      }
      _initAuthStarted = true;

      try {
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        if (existingSession) {
          setSession({
            access_token: existingSession.access_token,
            refresh_token: existingSession.refresh_token || '',
          });
          try {
            const profile = await getProfile(existingSession.user.id);
            setUser(profile as Profile);
          } catch {
            const persisted = useAuthStore.getState().user;
            if (persisted && persisted.id !== existingSession.user.id) {
              clearAuth();
            }
          }
        }
      } catch {
        // keep persist
      } finally {
        setLoading(false);
      }
    };
    initAuth();

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await supabaseSignIn(email, password);
      if (data.session) {
        setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
        const profile = await getProfile(data.session.user.id);
        setUser(profile as Profile);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login gagal';
      setError(msg.includes('Invalid login credentials')
        ? 'Email atau password salah. Pastikan akun sudah terdaftar.'
        : msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (
    email: string, password: string, fullName: string,
    role: UserRole, province: string, buyerType?: BuyerType
  ) => {
    setLoading(true);
    setError(null);

    // Signal to onAuthStateChange that we're handling this SIGNED_IN ourselves
    _isRegistering = true;

    try {
      const data = await supabaseSignUp(email, password, fullName, role, province, buyerType);

      if (!data.user) throw new Error('Pendaftaran gagal, coba lagi.');

      // If session is null, email confirmation is required
      if (!data.session) {
        setError(null);
        // Show user-friendly pending message via a special flag
        setUser({
          id: data.user.id, email, full_name: fullName, role,
          buyer_type: buyerType,
          identity_verified: false,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        } as Profile);
        // Caller should detect this and show "check email" message
        return;
      }

      // Session available (email auto-confirm is ON) — fetch real profile from DB
      setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

      // Retry fetching profile up to 3x — DB insert may lag slightly
      let profile: Profile | null = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          profile = (await getProfile(data.user.id)) as Profile;
          break;
        } catch {
          if (attempt < 2) await new Promise((r) => setTimeout(r, 600));
        }
      }

      if (profile) {
        setUser(profile);
      } else {
        // Fallback to synthetic profile if DB fetch keeps failing
        setUser({
          id: data.user.id, email, full_name: fullName, role,
          buyer_type: buyerType,
          identity_verified: false,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        } as Profile);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Pendaftaran gagal';
      const msg = raw.includes('user_role') || raw.includes('invalid input value')
        ? 'Tipe akun ini belum aktif di sistem. Hubungi admin.'
        : raw.includes('already registered') || raw.includes('already been registered')
        ? 'Email sudah terdaftar. Silakan masuk.'
        : raw;
      setError(msg);
      throw err;
    } finally {
      _isRegistering = false;
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await supabaseSignOut();
    } finally {
      clearAuth();
    }
  }, []);

  const isDriver = user?.role === 'driver';
  const isPengepulBuyer = user?.role === 'buyer' && user?.buyer_type === 'pengepul';
  const buyerType = user?.buyer_type ?? null;

  return { user, session, isAuthenticated, isLoading, error, login, register, logout, isDriver, isPengepulBuyer, buyerType };
}
