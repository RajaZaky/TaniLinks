const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://keqtezxurtuzcxmqugls.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlcXRlenh1cnR1emN4bXF1Z2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0OTQ1MTYsImV4cCI6MjA5NjA3MDUxNn0.be9DXQX9Nz_ot_ppWk5A6P3IO2VYaudCF2kB5pANUOg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  console.log('--- PROFILES ---');
  const { data: profiles } = await supabase.from('profiles').select('id, email, role, full_name');
  console.log(profiles);

  console.log('\n--- PRODUCTS ---');
  const { data: products } = await supabase.from('products').select('id, name, seller_id');
  console.log(products);

  console.log('\n--- ORDER ITEMS ---');
  const { data: orderItems } = await supabase.from('order_items').select('id, order_id, product_id, product_name, seller_id, quantity_kg, subtotal');
  console.log(orderItems);

  console.log('\n--- ORDERS ---');
  const { data: orders } = await supabase.from('orders').select('id, buyer_id, driver_id, status, total');
  console.log(orders);
}

check();
