-- TaniLink — Logistics Tables (GPS-based, simplified)
-- Migration: 004_logistics_tables

-- =============================================
-- SHIPMENTS: add driver assignment & GPS coordinates
-- =============================================

ALTER TABLE shipments
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS vehicle_id UUID REFERENCES vehicles(id),
  ADD COLUMN IF NOT EXISTS origin_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS origin_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS destination_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS destination_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS road_distance_km NUMERIC(8,2),
  ADD COLUMN IF NOT EXISTS estimated_duration_hours NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS pickup_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

-- =============================================
-- DRIVER LOCATIONS: GPS breadcrumb trail
-- append-only, auto-purge after 7 days via pg_cron or Supabase scheduled job
-- =============================================

CREATE TABLE IF NOT EXISTS driver_locations (
  id BIGSERIAL PRIMARY KEY,
  driver_id UUID NOT NULL REFERENCES profiles(id),
  shipment_id UUID REFERENCES shipments(id),
  lat NUMERIC(10,7) NOT NULL,
  lng NUMERIC(10,7) NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_driver_locations_driver ON driver_locations(driver_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_driver_locations_shipment ON driver_locations(shipment_id, recorded_at DESC);

-- =============================================
-- DELIVERY SCHEDULES: buyer preferred schedule
-- =============================================

CREATE TABLE IF NOT EXISTS delivery_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  preferred_date DATE NOT NULL,
  preferred_time_window delivery_time_window NOT NULL DEFAULT 'morning',
  is_flexible BOOLEAN DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Driver locations: driver inserts own, public read for active shipment tracking
ALTER TABLE driver_locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Drivers insert own location" ON driver_locations FOR INSERT WITH CHECK (driver_id = auth.uid());
CREATE POLICY "Anyone can read driver locations" ON driver_locations FOR SELECT USING (true);

-- Delivery schedules: buyer manages own
ALTER TABLE delivery_schedules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers manage own schedules" ON delivery_schedules FOR ALL USING (
  EXISTS (SELECT 1 FROM orders WHERE id = delivery_schedules.order_id AND buyer_id = auth.uid())
);
CREATE POLICY "Drivers read relevant schedules" ON delivery_schedules FOR SELECT USING (true);

-- Update shipments RLS to allow driver access
DROP POLICY IF EXISTS "Involved parties read shipments" ON shipments;
DROP POLICY IF EXISTS "Involved parties insert shipments" ON shipments;

CREATE POLICY "Involved parties read shipments" ON shipments FOR SELECT USING (
  from_user_id = auth.uid() OR
  to_user_id = auth.uid() OR
  driver_id = auth.uid()
);

CREATE POLICY "Farmer can insert shipments" ON shipments FOR INSERT WITH CHECK (from_user_id = auth.uid());

CREATE POLICY "Driver can update assigned shipments" ON shipments FOR UPDATE USING (
  driver_id = auth.uid() OR from_user_id = auth.uid()
);
