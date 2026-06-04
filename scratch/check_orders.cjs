const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://keqtezxurtuzcxmqugls.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlcXRlenh1cnR1emN4bXF1Z2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0OTQ1MTYsImV4cCI6MjA5NjA3MDUxNn0.be9DXQX9Nz_ot_ppWk5A6P3IO2VYaudCF2kB5pANUOg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log('Fetching all orders...');
  const { data, error } = await supabase
    .from('orders')
    .select('id, status, driver_id, buyer_id, shipments(*)');
  
  if (error) {
    console.error('Failed to fetch:', error);
  } else {
    console.log('Orders:', JSON.stringify(data, null, 2));
  }
}

test();
