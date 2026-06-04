import { supabase } from '../../config/supabase';

export async function setDriverOnline(driverId: string, isOnline: boolean) {
  const { error } = await supabase
    .from('drivers')
    .update({ is_online: isOnline, current_lat: null, current_lng: null })
    .eq('id', driverId);
  if (error) throw error;
}

export async function updateDriverLocation(
  driverId: string,
  shipmentId: string | null,
  lat: number,
  lng: number
) {
  await supabase
    .from('drivers')
    .update({ current_lat: lat, current_lng: lng })
    .eq('id', driverId);

  await supabase.from('driver_locations').insert({
    driver_id: driverId,
    shipment_id: shipmentId,
    lat,
    lng,
  });
}

/** Fetch driver's current location from DB */
export async function fetchDriverCurrentLocation(
  driverId: string
): Promise<{ lat: number; lng: number } | null> {
  const { data, error } = await supabase
    .from('drivers')
    .select('current_lat, current_lng')
    .eq('id', driverId)
    .maybeSingle();

  if (error || !data) return null;
  const { current_lat, current_lng } = data as { current_lat: number | null; current_lng: number | null };
  if (!current_lat || !current_lng) return null;
  return { lat: current_lat, lng: current_lng };
}

/** Fetch driver's active vehicle to get capacity */
export async function fetchDriverVehicle(driverId: string) {
  const { data, error } = await supabase
    .from('vehicles')
    .select('id, type, capacity_kg, has_cooler, license_plate, volume_m3')
    .eq('driver_id', driverId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) return null;
  return data as {
    id: string;
    type: string;
    capacity_kg: number;
    has_cooler: boolean;
    license_plate: string;
    volume_m3: number | null;
  } | null;
}

/** Fetch available orders filtered by driver vehicle capacity and province */
export async function fetchAvailableOrders(driverCapacityKg?: number, driverProvince?: string) {
  let query = supabase
    .from('orders')
    .select(`
      id,
      total_weight_kg,
      vehicle_type,
      shipping_address,
      created_at,
      shipments (
        id,
        origin_lat,
        origin_lng,
        destination_lat,
        destination_lng,
        road_distance_km,
        estimated_duration_hours
      ),
      order_items (
        quantity_kg,
        products (
          name,
          location,
          pickup_lat,
          pickup_lng,
          seller_id
        )
      ),
      profiles!buyer_id (
        full_name,
        location_province,
        location_city
      )
    `)
    .eq('status', 'confirmed')
    .is('driver_id', null)
    .order('created_at', { ascending: false })
    .limit(50);

  // Filter by capacity: only show orders driver's vehicle can handle
  if (driverCapacityKg && driverCapacityKg > 0) {
    query = query.lte('total_weight_kg', driverCapacityKg);
  }

  const { data, error } = await query;
  if (error) throw error;

  let results = data ?? [];

  // Soft-sort: local province orders first, then national
  if (driverProvince) {
    const local = results.filter((o) => {
      const buyer = o.profiles as unknown as { location_province?: string } | null;
      return buyer?.location_province === driverProvince;
    });
    const national = results.filter((o) => {
      const buyer = o.profiles as unknown as { location_province?: string } | null;
      return buyer?.location_province !== driverProvince;
    });
    results = [...local, ...national];
  }

  return results;
}

export async function acceptOrder(orderId: string, driverId: string) {
  const { error } = await supabase
    .from('orders')
    .update({ driver_id: driverId, status: 'assigned' })
    .eq('id', orderId)
    .is('driver_id', null);

  if (error) throw error;

  await supabase
    .from('shipments')
    .update({ driver_id: driverId, status: 'assigned' })
    .eq('order_id', orderId);
}

export async function confirmPickup(
  shipmentId: string,
  orderId: string,
  commodityId: number,
  freshnessData: {
    road_distance_km: number;
    vehicle_type: string;
    has_cooler: boolean;
    predicted_score: number;
    risk_level: string;
    estimated_duration_hours: number;
  }
) {
  const now = new Date().toISOString();

  await supabase
    .from('shipments')
    .update({ status: 'picked_up', pickup_at: now })
    .eq('id', shipmentId);

  await supabase
    .from('orders')
    .update({ status: 'dikirim' })
    .eq('id', orderId);

  await supabase.from('freshness_records').insert({
    shipment_id: shipmentId,
    commodity_id: commodityId,
    score_at_pickup: 95,
    predicted_score_on_arrival: freshnessData.predicted_score,
    risk_level: freshnessData.risk_level,
    vehicle_type: freshnessData.vehicle_type,
    has_cooler: freshnessData.has_cooler,
    road_distance_km: freshnessData.road_distance_km,
    estimated_duration_hours: freshnessData.estimated_duration_hours,
    model_version: '1.0-rule-based',
  });
}

export async function confirmDelivery(shipmentId: string, orderId: string, driverId: string) {
  const now = new Date().toISOString();

  await supabase
    .from('shipments')
    .update({ status: 'delivered', delivered_at: now })
    .eq('id', shipmentId);

  await supabase
    .from('orders')
    .update({ status: 'selesai' })
    .eq('id', orderId);

  await supabase
    .from('drivers')
    .update({ current_lat: null, current_lng: null })
    .eq('id', driverId);
}

export async function fetchActiveShipment(driverId: string) {
  const { data, error } = await supabase
    .from('shipments')
    .select(`
      id,
      order_id,
      status,
      origin_lat,
      origin_lng,
      destination_lat,
      destination_lng,
      road_distance_km,
      estimated_duration_hours,
      pickup_at,
      orders (
        id,
        shipping_address,
        vehicle_type,
        shipping_cost,
        order_items (
          quantity_kg,
          profiles!seller_id (
            full_name,
            location_province,
            location_city
          ),
          products (
            name,
            commodity_id,
            location,
            pickup_lat,
            pickup_lng
          )
        ),
        profiles!buyer_id (
          full_name,
          location_province
        )
      )
    `)
    .eq('driver_id', driverId)
    .in('status', ['assigned', 'picked_up'])
    .maybeSingle();

  if (error) throw error;
  return data;
}

/** Fetch latest driver location for real-time tracking (used by buyer) */
export async function fetchLatestDriverLocation(
  shipmentId: string
): Promise<{ lat: number; lng: number; recorded_at: string } | null> {
  const { data, error } = await supabase
    .from('driver_locations')
    .select('lat, lng, recorded_at')
    .eq('shipment_id', shipmentId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;
  return data as { lat: number; lng: number; recorded_at: string };
}
