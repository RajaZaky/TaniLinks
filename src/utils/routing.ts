// OSRM open-source routing engine (public demo server)
// For production: host your own OSRM instance with Indonesia OSM data
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

export interface RouteResult {
  distance_km: number;
  duration_seconds: number;
  duration_minutes: number;
  geometry: GeoJSON.LineString;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export async function getRoute(origin: LatLng, destination: LatLng): Promise<RouteResult | null> {
  try {
    const url = `${OSRM_BASE}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.length) return null;

    const route = data.routes[0];
    return {
      distance_km: Math.round((route.distance / 1000) * 10) / 10,
      duration_seconds: Math.round(route.duration),
      duration_minutes: Math.round(route.duration / 60),
      geometry: route.geometry,
    };
  } catch {
    return null;
  }
}

/**
 * Multi-waypoint route: Driver → Petani → Buyer (3 points via OSRM)
 * Returns combined geometry and per-segment info.
 */
export interface MultiRouteResult {
  total_distance_km: number;
  total_duration_minutes: number;
  segments: RouteResult[];
  combined_geometry: GeoJSON.LineString;
}

export async function getMultiWaypointRoute(waypoints: LatLng[]): Promise<MultiRouteResult | null> {
  if (waypoints.length < 2) return null;
  try {
    const coords = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
    const url = `${OSRM_BASE}/${coords}?overview=full&geometries=geojson&steps=false`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.length) return null;

    const route = data.routes[0];
    const totalDist = Math.round((route.distance / 1000) * 10) / 10;
    const totalDur = Math.round(route.duration / 60);

    // Build per-leg segments
    const legs = route.legs as Array<{ distance: number; duration: number }>;
    const segments: RouteResult[] = legs.map((leg) => {
      // Each leg shares the main geometry; approximate with full geometry per leg
      return {
        distance_km: Math.round((leg.distance / 1000) * 10) / 10,
        duration_seconds: Math.round(leg.duration),
        duration_minutes: Math.round(leg.duration / 60),
        geometry: route.geometry, // combined
      };
    });

    return {
      total_distance_km: totalDist,
      total_duration_minutes: totalDur,
      segments,
      combined_geometry: route.geometry,
    };
  } catch {
    return null;
  }
}

// Estimate delivery fee based on distance and vehicle type
const FEE_PER_KM: Record<string, number> = {
  motorcycle: 3000,
  car: 5000,
  pickup: 6000,
  box_truck: 8000,
  truck: 10000,
  cooler_truck: 12000,
};

const BASE_FEE: Record<string, number> = {
  motorcycle: 10000,
  car: 15000,
  pickup: 25000,
  box_truck: 40000,
  truck: 60000,
  cooler_truck: 80000,
};

export function estimateDeliveryFee(distanceKm: number, vehicleType: string): number {
  const base = BASE_FEE[vehicleType] ?? 25000;
  const perKm = FEE_PER_KM[vehicleType] ?? 5000;
  return Math.round((base + perKm * distanceKm) / 1000) * 1000;
}

// Average speed by vehicle type (km/h)
const AVG_SPEED: Record<string, number> = {
  motorcycle: 40,
  car: 35,
  pickup: 50,
  box_truck: 45,
  truck: 40,
  cooler_truck: 35,
};

export function estimateDurationMinutes(distanceKm: number, vehicleType: string): number {
  const speed = AVG_SPEED[vehicleType] ?? 40;
  return Math.round((distanceKm / speed) * 60);
}

// Haversine distance (crow-flies) as fallback
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Vehicle capacity constraints */
export const VEHICLE_CAPACITY_KG: Record<string, number> = {
  motorcycle: 50,
  car: 200,
  pickup: 1000,
  box_truck: 3000,
  truck: 8000,
  cooler_truck: 5000,
};

/** Given total weight, return list of eligible vehicle types */
export function getEligibleVehicles(totalWeightKg: number): string[] {
  return Object.entries(VEHICLE_CAPACITY_KG)
    .filter(([, cap]) => cap >= totalWeightKg)
    .map(([type]) => type);
}
