import { useEffect } from 'react';
import { supabase } from '../config/supabase';

export function useRealtime<T>(
  table: string,
  filter: Record<string, unknown>,
  onUpdate: (payload: { new: T; old: T; eventType: 'INSERT' | 'UPDATE' | 'DELETE' }) => void
) {
  useEffect(() => {
    let channel = supabase
      .channel(`${table}-realtime`)
      .on(
        'postgres_changes' as never,
        { event: '*', schema: 'public', table, filter: Object.keys(filter).length > 0 ? `${Object.keys(filter)[0]}=eq.${Object.values(filter)[0]}` : undefined },
        (payload: { new: T; old: T; eventType: 'INSERT' | 'UPDATE' | 'DELETE' }) => {
          onUpdate(payload);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, JSON.stringify(filter)]);
}
