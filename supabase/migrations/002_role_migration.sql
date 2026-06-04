-- TaniLink — Role Architecture Migration
-- Migration: 002_role_migration
-- Purpose: Add driver role, buyer_type sub-typing, migrate pengepul→buyer

-- =============================================
-- 1. EXTEND EXISTING ENUMS
-- =============================================

-- Add driver to user_role enum
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'driver';

-- Add driver to forum_category enum
ALTER TYPE forum_category ADD VALUE IF NOT EXISTS 'driver';

-- Add new shipment statuses (additive, old values kept for compatibility)
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'waiting_driver';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'assigned';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'picked_up';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'delivered';

-- =============================================
-- 2. NEW ENUMS
-- =============================================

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
  CREATE TYPE delivery_time_window AS ENUM ('morning', 'afternoon', 'evening');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE freshness_risk AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================
-- 3. ALTER EXISTING TABLES
-- =============================================

-- profiles: add buyer_type and business_docs_url
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS buyer_type buyer_type,
  ADD COLUMN IF NOT EXISTS business_docs_url TEXT;

-- commodities: add freshness decay rate for prediction model
ALTER TABLE commodities
  ADD COLUMN IF NOT EXISTS freshness_decay_rate_per_hour NUMERIC(4,2) DEFAULT 0.5;

-- orders: add logistics & delivery fields
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS vehicle_type vehicle_type,
  ADD COLUMN IF NOT EXISTS delivery_type delivery_type DEFAULT 'regular',
  ADD COLUMN IF NOT EXISTS scheduled_delivery_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS total_weight_kg NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS estimated_delivery_at TIMESTAMPTZ;

-- products: add pickup location and min order
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS pickup_location_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS pickup_location_lng NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS min_order_kg NUMERIC(8,2) DEFAULT 1,
  ADD COLUMN IF NOT EXISTS harvest_date DATE;

-- =============================================
-- 4. DATA MIGRATION: pengepul → buyer
-- =============================================
-- Migrate all existing pengepul accounts to buyer role with buyer_type='pengepul'
-- Run AFTER the enum value 'driver' is committed (ALTER TYPE is transactional in PG14+)

UPDATE profiles
SET
  role = 'buyer',
  buyer_type = 'pengepul'
WHERE role = 'pengepul';

-- =============================================
-- 5. SEED: freshness decay rates per commodity
-- =============================================
UPDATE commodities SET freshness_decay_rate_per_hour = 1.2 WHERE name = 'Cabai Merah';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.5 WHERE name = 'Bawang Merah';
UPDATE commodities SET freshness_decay_rate_per_hour = 1.8 WHERE name = 'Tomat';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.7 WHERE name = 'Wortel';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.4 WHERE name = 'Kentang';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.8 WHERE name = 'Kubis';
UPDATE commodities SET freshness_decay_rate_per_hour = 2.0 WHERE name = 'Mangga';
UPDATE commodities SET freshness_decay_rate_per_hour = 0.1 WHERE name = 'Beras Premium';
