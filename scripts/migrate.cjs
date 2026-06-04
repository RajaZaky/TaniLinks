const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const SERVICE_ROLE_KEY = process.argv[2] || process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_URL = 'https://keqtezxurtuzcxqugls.supabase.co';

if (!SERVICE_ROLE_KEY) {
  console.error('Usage: node scripts/migrate.js <service_role_key>');
  console.error('Or set SUPABASE_SERVICE_ROLE_KEY env variable');
  process.exit(1);
}

const sqlFile = path.join(__dirname, '..', 'supabase', 'migrations', '001_initial_schema.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

async function migrate() {
  console.log('Connecting to Supabase...');
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log('Running migration (001_initial_schema.sql)...');
  const { data, error } = await supabase.rpc('exec_sql', { sql_text: sql }).maybeSingle();

  if (error) {
    // Try direct SQL API via REST
    console.log('RPC not available, trying REST SQL API...');
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ sql_text: sql }),
    });

    if (!response.ok) {
      // If exec_sql RPC not available, try the SQL API endpoint
      console.log('Trying Management API...');
      const mgmtResponse = await fetch(`https://api.supabase.com/v1/projects/keqtezxurtuzcxqugls/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({ query: sql }),
      });

      if (!mgmtResponse.ok) {
        const text = await mgmtResponse.text();
        console.error('Management API failed:', mgmtResponse.status, text.substring(0, 300));
        console.log('\n--- FALLBACK ---');
        console.log('Run this SQL in the Supabase Dashboard:');
        console.log(`  https://supabase.com/dashboard/project/keqtezxurtuzcxqugls/sql`);
        console.log(`  File: supabase/migrations/001_initial_schema.sql`);
        process.exit(1);
      }
      console.log('Migration applied via Management API!');
      return;
    }
    console.log('Migration applied via REST API!');
    return;
  }

  console.log('Migration applied successfully!');
}

// First check what tables exist
async function checkStatus() {
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log('\nChecking existing tables...');
  const { data, error } = await supabase
    .from('profiles')
    .select('count', { count: 'exact', head: true });

  if (error) {
    console.log('profiles table: NOT FOUND (needs migration)');
    return false;
  }
  console.log('profiles table: EXISTS');
  return true;
}

async function main() {
  // Try direct SQL execution via REST
  console.log('Attempting to apply migration via Supabase SQL API...\n');

  const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    method: 'GET',
    headers: {
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'Prefer': 'return=minimal',
    },
  });

  if (!response.ok) {
    console.log('Cannot reach Supabase REST API. Opening SQL file for manual execution...');
    console.log(`\nPlease go to: https://supabase.com/dashboard/project/keqtezxurtuzcxqugls/sql`);
    console.log(`And paste the contents of: supabase/migrations/001_initial_schema.sql`);
    return;
  }

  // Try exec_sql via the SQL API
  console.log('Connected. Executing SQL migration...\n');

  const sqlRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ sql_text: sql }),
  });

  if (!sqlRes.ok) {
    const errText = await sqlRes.text();
    console.error('SQL execution failed:', sqlRes.status);
    console.error(errText.substring(0, 500));
    console.log('\nPlease run manually via dashboard:');
    console.log('https://supabase.com/dashboard/project/keqtezxurtuzcxqugls/sql');
    console.log('File: supabase/migrations/001_initial_schema.sql');
    process.exit(1);
  }

  const result = await sqlRes.json();
  console.log('Migration applied successfully!');

  // Verify tables were created
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const tables = ['profiles', 'commodities', 'products', 'orders', 'cart_items', 'forum_threads', 'notifications'];
  console.log('\nVerifying tables...');
  for (const table of tables) {
    const { error } = await supabase.from(table).select('count', { count: 'exact', head: true });
    console.log(`  ${error ? '❌' : '✅'} ${table}`);
  }
}

main().catch(console.error);
