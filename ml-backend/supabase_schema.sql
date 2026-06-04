-- Run this SQL in your Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- Step 1: Create tables

CREATE TABLE IF NOT EXISTS commodity_prices (
  id BIGSERIAL PRIMARY KEY,
  province TEXT NOT NULL,
  commodity TEXT NOT NULL,
  date DATE NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  UNIQUE(province, commodity, date)
);

CREATE TABLE IF NOT EXISTS commodity_forecasts (
  id BIGSERIAL PRIMARY KEY,
  province TEXT NOT NULL,
  commodity TEXT NOT NULL,
  forecast_date DATE NOT NULL,
  horizon_months INTEGER NOT NULL,
  predicted_price NUMERIC(12,2) NOT NULL,
  model TEXT DEFAULT 'lightgbm',
  generated_at TIMESTAMPTZ NOT NULL,
  UNIQUE(province, commodity, forecast_date, horizon_months)
);

-- Step 2: Grant access to anon role (needed for both seeder and React frontend)
GRANT SELECT, INSERT ON commodity_prices TO anon;
GRANT SELECT, INSERT ON commodity_forecasts TO anon;
GRANT USAGE ON SEQUENCE commodity_prices_id_seq TO anon;
GRANT USAGE ON SEQUENCE commodity_forecasts_id_seq TO anon;

-- Step 3: (Optional) After seeding is complete, restrict to read-only:
-- REVOKE INSERT ON commodity_prices FROM anon;
-- REVOKE INSERT ON commodity_forecasts FROM anon;
