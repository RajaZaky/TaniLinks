import { supabase } from '../../config/supabase';
import type { CartItemLocal } from '../../stores/cartStore';
import type { PaymentMethod, VehicleType, DeliveryType } from '../../types/models';
import { getEligibleVehicles } from '../../utils/routing';

interface ShippingAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postal: string;
  lat?: number;
  lng?: number;
}

interface CreateOrderParams {
  buyerId: string;
  cartItems: CartItemLocal[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  vehicleType?: VehicleType;
  deliveryType?: DeliveryType;
}

export async function createOrder(params: CreateOrderParams) {
  const { buyerId, cartItems, shippingAddress, paymentMethod, vehicleType, deliveryType } = params;

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingCost = vehicleType === 'cooler_truck' ? 145000
    : vehicleType === 'truck' ? 120000
    : vehicleType === 'box_truck' ? 90000
    : vehicleType === 'pickup' ? 75000
    : vehicleType === 'car' ? 45000
    : 25000;
  const total = subtotal + shippingCost;
  const totalWeightKg = cartItems.reduce((s, i) => s + i.quantity, 0);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      buyer_id: buyerId,
      status: 'confirmed',
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      vehicle_type: vehicleType ?? 'pickup',
      delivery_type: deliveryType ?? 'regular',
      subtotal,
      shipping_cost: shippingCost,
      total,
      total_weight_kg: totalWeightKg,
    })
    .select('id')
    .single();

  if (orderError) throw orderError;
  const orderId = order.id as string;

  const productIds = cartItems.map((item) => item.productId);
  const { data: dbProducts, error: dbProductsError } = await supabase
    .from('products')
    .select('id, seller_id, pickup_lat, pickup_lng')
    .in('id', productIds);

  if (dbProductsError) throw dbProductsError;

  const orderItems = cartItems.map((item) => {
    const dbProduct = dbProducts?.find((p) => p.id === item.productId);
    return {
      order_id: orderId,
      product_id: item.productId,
      product_name: item.name,
      unit: '/kg',
      quantity_kg: item.quantity,
      price_per_unit: item.price,
      subtotal: item.price * item.quantity,
      seller_id: dbProduct?.seller_id || null,
    };
  });

  const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
  if (itemsError) throw itemsError;

  // Use pickup coords from first product if available
  const firstDbProduct = dbProducts?.find((p) => p.id === cartItems[0]?.productId);
  const originLat = (firstDbProduct?.pickup_lat as number | null) ?? null;
  const originLng = (firstDbProduct?.pickup_lng as number | null) ?? null;

  const { data: shipment, error: shipmentError } = await supabase
    .from('shipments')
    .insert({
      order_id: orderId,
      from_user_id: buyerId,
      to_user_id: buyerId,
      commodity: cartItems[0]?.name ?? 'Komoditas',
      quantity_kg: totalWeightKg,
      status: 'waiting_driver',
      origin: cartItems[0]?.location ?? 'Pickup location',
      destination: `${shippingAddress.city}, ${shippingAddress.province}`,
      origin_lat: originLat,
      origin_lng: originLng,
      destination_lat: shippingAddress.lat ?? null,
      destination_lng: shippingAddress.lng ?? null,
    })
    .select('id')
    .single();

  if (shipmentError) throw shipmentError;

  return { orderId, shipmentId: shipment.id as string };
}

export async function getMyOrders(buyerId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      status,
      total,
      subtotal,
      shipping_cost,
      payment_method,
      vehicle_type,
      total_weight_kg,
      created_at,
      shipping_address,
      order_items (
        id,
        product_name,
        quantity_kg,
        price_per_unit,
        subtotal
      ),
      shipments (
        id,
        status,
        pickup_at,
        delivered_at,
        driver_id,
        origin_lat,
        origin_lng,
        destination_lat,
        destination_lng,
        profiles!driver_id (
          full_name
        )
      )
    `)
    .eq('buyer_id', buyerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/** Full order detail for buyer — includes driver location, freshness, milestones */
export async function getOrderDetail(orderId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      status,
      total,
      subtotal,
      shipping_cost,
      payment_method,
      vehicle_type,
      total_weight_kg,
      created_at,
      shipping_address,
      driver_id,
      order_items (
        id,
        product_name,
        quantity_kg,
        price_per_unit,
        subtotal,
        seller_id,
        product_id,
        products (
          name,
          icon,
          freshness_score,
          pickup_lat,
          pickup_lng,
          location
        ),
        profiles!seller_id (
          id,
          full_name,
          location_province,
          location_city,
          avatar_url
        )
      ),
      shipments (
        id,
        status,
        pickup_at,
        delivered_at,
        origin_lat,
        origin_lng,
        destination_lat,
        destination_lng,
        road_distance_km,
        driver_id,
        profiles!driver_id (
          id,
          full_name,
          avatar_url
        )
      ),
      profiles!buyer_id (
        full_name,
        location_province
      )
    `)
    .eq('id', orderId)
    .single();

  if (error) throw error;

  // Separately fetch freshness_records for the shipment
  const shipments = (data?.shipments as unknown[]) ?? [];
  const shipment = shipments[0] as Record<string, unknown> | undefined;
  const shipmentId = shipment?.id as string | undefined;

  let freshnessRecord: Record<string, unknown> | null = null;
  let driverVehicle: Record<string, unknown> | null = null;
  let driverRating = 0;

  if (shipmentId) {
    const { data: fr } = await supabase
      .from('freshness_records')
      .select('*')
      .eq('shipment_id', shipmentId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    freshnessRecord = fr as Record<string, unknown> | null;
  }

  // Driver info
  const driverProfile = shipment?.['profiles!driver_id'] as Record<string, unknown> | null;
  const driverId = (shipment?.driver_id as string) ?? (data?.driver_id as string);

  if (driverId) {
    const { data: veh } = await supabase
      .from('vehicles')
      .select('type, capacity_kg, has_cooler, license_plate')
      .eq('driver_id', driverId)
      .eq('is_active', true)
      .maybeSingle();
    driverVehicle = veh as Record<string, unknown> | null;

    const { data: driverData } = await supabase
      .from('drivers')
      .select('rating')
      .eq('id', driverId)
      .maybeSingle();
    driverRating = (driverData as { rating?: number } | null)?.rating ?? 0;
  }

  return {
    order: data,
    shipment,
    shipmentId,
    freshnessRecord,
    driverProfile,
    driverVehicle,
    driverRating,
    driverId,
  };
}

/** Get eligible vehicle types for a given weight — for checkout UI */
export function getEligibleVehicleTypes(totalWeightKg: number) {
  return getEligibleVehicles(totalWeightKg);
}

export async function getOrderCount(buyerId: string): Promise<number> {
  const { count, error } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('buyer_id', buyerId);

  if (error) return 0;
  return count ?? 0;
}
