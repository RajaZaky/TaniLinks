const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://keqtezxurtuzcxmqugls.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlcXRlenh1cnR1emN4bXF1Z2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0OTQ1MTYsImV4cCI6MjA5NjA3MDUxNn0.be9DXQX9Nz_ot_ppWk5A6P3IO2VYaudCF2kB5pANUOg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log('Testing connection & order creation...');
  
  // 1. Try fetching orders structure
  const { data: orders, error: err1 } = await supabase
    .from('orders')
    .select('*')
    .limit(1);
  
  if (err1) {
    console.error('Error fetching orders:', err1);
  } else {
    console.log('Successfully fetched orders. Columns:', orders.length > 0 ? Object.keys(orders[0]) : 'No rows');
  }

  // 2. Test inserting into orders
  const { data: insertedOrder, error: err2 } = await supabase
    .from('orders')
    .insert({
      buyer_id: '00000000-0000-0000-0000-000000000000', // Dummy UUID to trigger RLS/foreign key
      status: 'confirmed',
      shipping_address: { city: 'Jogja' },
      payment_method: 'cod',
      subtotal: 10000,
      total: 85000,
    })
    .select('id')
    .single();

  console.log('Orders insert result/error:', err2);
}

test();
