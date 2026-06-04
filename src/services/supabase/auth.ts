import { supabase } from '../../config/supabase';
import type { UserRole, BuyerType } from '../../types/models';

export async function signUp(
  email: string, password: string, fullName: string,
  role: UserRole, province: string, buyerType?: BuyerType
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error('Sign up failed');

  const profileInsert: Record<string, unknown> = {
    id: data.user.id,
    email,
    full_name: fullName,
    role,
    location_province: province,
  };
  if (role === 'buyer' && buyerType) {
    profileInsert.buyer_type = buyerType;
  }

  const { error: profileError } = await supabase.from('profiles').insert(profileInsert);
  if (profileError) throw profileError;

  // Auto-create driver record for driver role
  if (role === 'driver') {
    await supabase.from('drivers').insert({ id: data.user.id });
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: { full_name?: string; phone?: string; location_full?: string; location_province?: string; location_city?: string }) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export function onAuthStateChange(callback: (event: string, session: unknown) => void) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}
