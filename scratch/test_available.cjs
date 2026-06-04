const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://keqtezxurtuzcxmqugls.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlcXRlenh1cnR1emN4bXF1Z2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0OTQ1MTYsImV4cCI6MjA5NjA3MDUxNn0.be9DXQX9Nz_ot_ppWk5A6P3IO2VYaudCF2kB5pANUOg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log('Testing fetchAvailableOrders query...');
  const { data, error } = await supabase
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
          pickup_location_lat,
          pickup_location_lng
        )
      ),
      profiles!buyer_id (
        full_name
      )
    `)
    .eq('status', 'confirmed')
    .is('driver_id', null)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Query failed:', error);
  } else {
    console.log('Query succeeded! Data count:', data.length);
    if (data.length > 0) {
      console.log('First order data:', JSON.stringify(data[0], null, 2));
    }
  }
}

test();
