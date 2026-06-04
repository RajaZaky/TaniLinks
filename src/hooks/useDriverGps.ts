import { useEffect, useRef, useCallback } from 'react';
import { updateDriverLocation } from '../services/supabase/driver';

const GPS_INTERVAL_MS = 30_000; // 30 seconds

interface UseDriverGpsOptions {
  driverId: string;
  shipmentId: string | null;
  active: boolean; // only track when actively delivering
  onPosition?: (lat: number, lng: number) => void;
}

export function useDriverGps({ driverId, shipmentId, active, onPosition }: UseDriverGpsOptions) {
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPositionRef = useRef<{ lat: number; lng: number } | null>(null);

  const pushLocation = useCallback(async (lat: number, lng: number) => {
    lastPositionRef.current = { lat, lng };
    onPosition?.(lat, lng);
    try {
      await updateDriverLocation(driverId, shipmentId, lat, lng);
    } catch {
      // Silently fail — GPS update is best-effort
    }
  }, [driverId, shipmentId, onPosition]);

  useEffect(() => {
    if (!active || !navigator.geolocation) return;

    // Initial position immediately
    navigator.geolocation.getCurrentPosition(
      (pos) => pushLocation(pos.coords.latitude, pos.coords.longitude),
      () => {}
    );

    // Watch position continuously for UI updates
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        lastPositionRef.current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onPosition?.(pos.coords.latitude, pos.coords.longitude);
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10_000 }
    );

    // Push to Supabase every 30 seconds
    intervalRef.current = setInterval(() => {
      const pos = lastPositionRef.current;
      if (pos) {
        updateDriverLocation(driverId, shipmentId, pos.lat, pos.lng).catch(() => {});
      }
    }, GPS_INTERVAL_MS);

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, [active, driverId, shipmentId, pushLocation, onPosition]);

  return { lastPosition: lastPositionRef.current };
}
