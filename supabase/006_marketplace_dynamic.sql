-- TaniLink — Dynamic Marketplace Migration
-- Migration: 006_marketplace_dynamic
-- Run this in Supabase SQL Editor

-- ============================================================
-- PART A — Run first (enum values must commit before use)
-- ============================================================
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'confirmed';
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'assigned';

-- ============================================================
-- PART B — Run after Part A
-- ============================================================

-- Add lat/lng to profiles for location-aware search
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS lng NUMERIC(10,7);

-- Add pickup coordinates to products
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS pickup_lat NUMERIC(10,7),
  ADD COLUMN IF NOT EXISTS pickup_lng NUMERIC(10,7);

-- Ensure commodities table has all necessary columns for dropdown
-- (icon column should already exist from migration 001)
ALTER TABLE commodities
  ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT '🌿';

-- Index for faster marketplace queries
CREATE INDEX IF NOT EXISTS idx_products_active_stock ON products(is_active, stock_kg) WHERE is_active = true AND stock_kg > 0;
CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_commodity ON products(commodity_id);

-- Update RLS: ensure commodities are publicly readable
DROP POLICY IF EXISTS "Anyone can read commodities" ON commodities;
CREATE POLICY "Anyone can read commodities" ON commodities FOR SELECT USING (true);

-- Allow authenticated users to create products
DROP POLICY IF EXISTS "Sellers can insert products" ON products;
CREATE POLICY "Sellers can insert products" ON products FOR INSERT WITH CHECK (seller_id = auth.uid());

-- Allow sellers to update own products
DROP POLICY IF EXISTS "Sellers can update own products" ON products;
CREATE POLICY "Sellers can update own products" ON products FOR UPDATE USING (seller_id = auth.uid());

-- Allow sellers to delete own products
DROP POLICY IF EXISTS "Sellers can delete own products" ON products;
CREATE POLICY "Sellers can delete own products" ON products FOR DELETE USING (seller_id = auth.uid());

-- Buyers can read all active products
DROP POLICY IF EXISTS "Anyone can read active products" ON products;
CREATE POLICY "Anyone can read active products" ON products FOR SELECT USING (true);
