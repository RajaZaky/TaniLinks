-- ============================================================
-- INSTRUKSI: Jalankan di Supabase Dashboard → SQL Editor
-- LANGKAH 1: Paste dan Run BAGIAN A dulu (ALTER TYPE saja)
-- LANGKAH 2: Paste dan Run BAGIAN B (sisanya)
-- Kedua bagian harus dijalankan terpisah!
-- ============================================================


-- ============================================================
-- BAGIAN A — Jalankan ini dulu, sendirian
-- ============================================================

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'driver';
ALTER TYPE forum_category ADD VALUE IF NOT EXISTS 'driver';


-- ============================================================
-- BAGIAN B — Jalankan setelah Bagian A selesai
-- ============================================================

-- Enum baru
DO $$ BEGIN
  CREATE TYPE buyer_type AS ENUM (
    'individual', 'pengepul', 'restaurant', 'f_and_b',
    'retail', 'distributor', 'hotel', 'pasar_induk', 'umkm'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE vehicle_type AS ENUM (
    'motorcycle', 'car', 'pickup', 'box_truck', 'truck', 'cooler_truck'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_type AS ENUM ('regular', 'express', 'scheduled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE freshness_risk AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_time_window AS ENUM ('morning', 'afternoon', 'evening');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Kolom baru di tabel existing
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS buyer_type buyer_type,
  ADD COLUMN IF NOT EXISTS business_docs_url TEXT;

ALTER TABLE commodities
  ADD COLUMN IF NOT EXISTS freshness_decay_rate_per_hour NUMERIC(4,2) DEFAULT 0.5;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS vehicle_type vehicle_type,
  ADD COLUMN IF NOT EXISTS delivery_type delivery_type DEFAULT 'regular',
  ADD COLUMN IF NOT EXISTS scheduled_delivery_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS total_weight_kg NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS estimated_delivery_at TIMESTAMPTZ;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS pickup_location_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS pickup_location_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS min_order_kg NUMERIC(8,2) DEFAULT 1,
  ADD COLUMN IF NOT EXISTS harvest_date DATE;

-- Tabel drivers
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  is_online BOOLEAN DEFAULT false,
  current_lat NUMERIC(10,7),
  current_lng NUMERIC(10,7),
  rating NUMERIC(2,1) DEFAULT 5.0,
  total_deliveries INTEGER DEFAULT 0,
  total_earnings NUMERIC(14,2) DEFAULT 0,
  bank_account_id UUID REFERENCES bank_accounts(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read drivers" ON drivers;
CREATE POLICY "Anyone can read drivers" ON drivers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Drivers manage own record" ON drivers;
CREATE POLICY "Drivers manage own record" ON drivers FOR ALL USING (id = auth.uid());

-- Tabel vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  type vehicle_type NOT NULL,
  license_plate TEXT NOT NULL,
  capacity_kg NUMERIC(10,2) NOT NULL,
  has_cooler BOOLEAN DEFAULT false,
  volume_m3 NUMERIC(6,2),
  is_active BOOLEAN DEFAULT true,
  documents_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read vehicles" ON vehicles;
CREATE POLICY "Anyone can read vehicles" ON vehicles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Driver manages own vehicles" ON vehicles;
CREATE POLICY "Driver manages own vehicles" ON vehicles FOR ALL USING (driver_id = auth.uid());

-- Tambah kolom driver ke shipments (harus ada sebelum policy freshness_records)
ALTER TABLE shipments
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS vehicle_id UUID,
  ADD COLUMN IF NOT EXISTS origin_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS origin_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS destination_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS destination_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS road_distance_km NUMERIC(8,2),
  ADD COLUMN IF NOT EXISTS estimated_duration_hours NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS pickup_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

-- Tabel driver_locations
CREATE TABLE IF NOT EXISTS driver_locations (
  id BIGSERIAL PRIMARY KEY,
  driver_id UUID NOT NULL REFERENCES profiles(id),
  shipment_id UUID REFERENCES shipments(id),
  lat NUMERIC(10,7) NOT NULL,
  lng NUMERIC(10,7) NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_driver_locations_driver ON driver_locations(driver_id, recorded_at DESC);

ALTER TABLE driver_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Drivers insert own location" ON driver_locations;
CREATE POLICY "Drivers insert own location" ON driver_locations FOR INSERT WITH CHECK (driver_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can read driver locations" ON driver_locations;
CREATE POLICY "Anyone can read driver locations" ON driver_locations FOR SELECT USING (true);

-- Tabel delivery_schedules
CREATE TABLE IF NOT EXISTS delivery_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  preferred_date DATE NOT NULL,
  preferred_time_window delivery_time_window NOT NULL DEFAULT 'morning',
  is_flexible BOOLEAN DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE delivery_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Buyers manage own schedules" ON delivery_schedules;
CREATE POLICY "Buyers manage own schedules" ON delivery_schedules FOR ALL USING (
  EXISTS (SELECT 1 FROM orders WHERE id = delivery_schedules.order_id AND buyer_id = auth.uid())
);

-- Tabel freshness_records
CREATE TABLE IF NOT EXISTS freshness_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  score_at_pickup INTEGER NOT NULL DEFAULT 95 CHECK (score_at_pickup BETWEEN 0 AND 100),
  predicted_score_on_arrival INTEGER NOT NULL CHECK (predicted_score_on_arrival BETWEEN 0 AND 100),
  actual_score_on_arrival INTEGER CHECK (actual_score_on_arrival BETWEEN 0 AND 100),
  risk_level freshness_risk NOT NULL DEFAULT 'low',
  vehicle_type vehicle_type NOT NULL,
  has_cooler BOOLEAN NOT NULL DEFAULT false,
  ambient_temp_celsius NUMERIC(4,1) NOT NULL DEFAULT 28.0,
  road_distance_km NUMERIC(8,2) NOT NULL,
  estimated_duration_hours NUMERIC(6,2) NOT NULL,
  actual_duration_hours NUMERIC(6,2),
  model_version TEXT NOT NULL DEFAULT '1.0-rule-based',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(shipment_id)
);

ALTER TABLE freshness_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Involved parties read freshness records" ON freshness_records;
CREATE POLICY "Involved parties read freshness records" ON freshness_records FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM shipments s
    WHERE s.id = freshness_records.shipment_id
      AND (s.from_user_id = auth.uid() OR s.to_user_id = auth.uid() OR s.driver_id = auth.uid())
  )
);

-- Migrasi akun pengepul → buyer
UPDATE profiles
SET role = 'buyer', buyer_type = 'pengepul'
WHERE role = 'pengepul';

-- Seed freshness decay rates
UPDATE commodities SET freshness_decay_rate_per_hour = 1.2 WHERE name = 'Cabai Merah';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.5 WHERE name = 'Bawang Merah';
UPDATE commodities SET freshness_decay_rate_per_hour = 1.8 WHERE name = 'Tomat';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.7 WHERE name = 'Wortel';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.4 WHERE name = 'Kentang';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.8 WHERE name = 'Kubis';
UPDATE commodities SET freshness_decay_rate_per_hour = 2.0 WHERE name = 'Mangga';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.1 WHERE name = 'Beras Premium';
