-- TaniLink — Freshness Prediction Records
-- Migration: 005_freshness_tables

-- =============================================
-- FRESHNESS RECORDS
-- Created automatically when driver taps "Konfirmasi Pickup"
-- =============================================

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
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(shipment_id)
);

CREATE INDEX IF NOT EXISTS idx_freshness_records_shipment ON freshness_records(shipment_id);
CREATE INDEX IF NOT EXISTS idx_freshness_records_commodity ON freshness_records(commodity_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE freshness_records ENABLE ROW LEVEL SECURITY;

-- Anyone involved in the shipment can read the freshness record
CREATE POLICY "Involved parties read freshness records" ON freshness_records FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM shipments s
    WHERE s.id = freshness_records.shipment_id
      AND (s.from_user_id = auth.uid() OR s.to_user_id = auth.uid() OR s.driver_id = auth.uid())
  )
);

-- Driver or system inserts freshness record
CREATE POLICY "Driver inserts freshness record" ON freshness_records FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM shipments s
    WHERE s.id = freshness_records.shipment_id
      AND s.driver_id = auth.uid()
  )
);

-- Buyer can update actual_score_on_arrival after delivery
CREATE POLICY "Buyer updates actual freshness" ON freshness_records FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM shipments s
    JOIN orders o ON o.id = s.order_id
    WHERE s.id = freshness_records.shipment_id
      AND o.buyer_id = auth.uid()
  )
);
