-- TaniLink — Driver & Vehicle Tables
-- Migration: 003_driver_tables

-- =============================================
-- DRIVERS TABLE
-- 1:1 with profiles where role='driver'
-- =============================================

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

-- =============================================
-- VEHICLES TABLE
-- N:1 with drivers
-- =============================================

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

CREATE INDEX IF NOT EXISTS idx_vehicles_driver ON vehicles(driver_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Drivers: public read, self update
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read drivers" ON drivers FOR SELECT USING (true);
CREATE POLICY "Drivers manage own record" ON drivers FOR ALL USING (id = auth.uid());

-- Vehicles: public read, owner driver manages
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read vehicles" ON vehicles FOR SELECT USING (true);
CREATE POLICY "Driver manages own vehicles" ON vehicles FOR ALL USING (
  driver_id = auth.uid()
);
