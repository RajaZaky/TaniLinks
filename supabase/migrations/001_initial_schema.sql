-- TaniLink (Raja) - Initial Database Schema
-- Migration: 001_initial_schema

-- =============================================
-- ENUMS
-- =============================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('petani', 'pengepul', 'buyer');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('diproses', 'dikirim', 'selesai', 'dibatalkan');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE shipment_status AS ENUM ('dikemas', 'dikirim', 'dalam_perjalanan', 'tiba');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('bca', 'bri', 'cod', 'ewallet');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_type AS ENUM ('danger', 'warning', 'info');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE freshness_level AS ENUM ('fresh', 'medium', 'nearly', 'spoiled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE stock_status AS ENUM ('banyak', 'sedang', 'sedikit');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE forum_category AS ENUM ('harga', 'distribusi', 'hama', 'panen', 'logistik', 'freshcheck', 'marketplace');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE transaction_type AS ENUM ('pembelian', 'penjualan');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================
-- TABLES
-- =============================================

-- Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'petani',
  phone TEXT,
  avatar_url TEXT,
  avatar_initial TEXT GENERATED ALWAYS AS (UPPER(LEFT(full_name, 1))) STORED,
  location_province TEXT,
  location_city TEXT,
  location_full TEXT,
  identity_verified BOOLEAN DEFAULT false,
  land_location TEXT,
  land_area_hectare NUMERIC(6,2),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bank Accounts
CREATE TABLE IF NOT EXISTS bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Commodities
CREATE TABLE IF NOT EXISTS commodities (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  bg_color TEXT NOT NULL,
  category TEXT,
  base_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT '/kg',
  cycle_days INTEGER DEFAULT 90,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Provinces
CREATE TABLE IF NOT EXISTS provinces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  centroid_lat NUMERIC(10,7),
  centroid_lng NUMERIC(10,7),
  demand_level TEXT DEFAULT 'Sedang',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Price History (OHLC daily data)
CREATE TABLE IF NOT EXISTS price_history (
  id BIGSERIAL PRIMARY KEY,
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  province_id TEXT NOT NULL REFERENCES provinces(id),
  date DATE NOT NULL,
  open_price NUMERIC(12,2) NOT NULL,
  high_price NUMERIC(12,2) NOT NULL,
  low_price NUMERIC(12,2) NOT NULL,
  close_price NUMERIC(12,2) NOT NULL,
  volume_kg NUMERIC(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(commodity_id, province_id, date)
);
CREATE INDEX IF NOT EXISTS idx_price_history_date ON price_history(commodity_id, province_id, date DESC);

-- Predictions
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  province_id TEXT REFERENCES provinces(id),
  forecast_date DATE NOT NULL,
  best_case_price NUMERIC(12,2),
  most_likely_price NUMERIC(12,2) NOT NULL,
  worst_case_price NUMERIC(12,2),
  confidence_upper NUMERIC(12,2),
  confidence_lower NUMERIC(12,2),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(commodity_id, province_id, forecast_date)
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type alert_type NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  commodity_id INTEGER REFERENCES commodities(id),
  province_id TEXT REFERENCES provinces(id),
  is_read BOOLEAN DEFAULT false,
  target_role user_role[],
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Marketplace Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES profiles(id),
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  image_url TEXT,
  price NUMERIC(12,2) NOT NULL,
  unit TEXT NOT NULL DEFAULT '/kg',
  stock_kg NUMERIC(10,2) NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  rating NUMERIC(2,1) DEFAULT 0,
  sold_count INTEGER DEFAULT 0,
  badge TEXT,
  freshness_score INTEGER DEFAULT 85,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Product Images
CREATE TABLE IF NOT EXISTS product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity_kg NUMERIC(8,2) NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Wishlists
CREATE TABLE IF NOT EXISTS wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES profiles(id),
  status order_status DEFAULT 'diproses',
  shipping_address JSONB NOT NULL,
  payment_method payment_method NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL,
  shipping_cost NUMERIC(10,2) DEFAULT 0,
  total NUMERIC(12,2) NOT NULL,
  delivery_slot TEXT,
  freshness_prediction_score INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL,
  quantity_kg NUMERIC(8,2) NOT NULL,
  price_per_unit NUMERIC(12,2) NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL,
  seller_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES orders(id),
  method payment_method NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Shipments
CREATE TABLE IF NOT EXISTS shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  from_user_id UUID NOT NULL REFERENCES profiles(id),
  to_user_id UUID NOT NULL REFERENCES profiles(id),
  commodity TEXT NOT NULL,
  quantity_kg NUMERIC(10,2) NOT NULL,
  status shipment_status NOT NULL DEFAULT 'dikemas',
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  barcode_hash TEXT,
  estimated_arrival TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Traceability Records
CREATE TABLE IF NOT EXISTS traceability_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  step_label TEXT NOT NULL,
  step_icon TEXT NOT NULL,
  location TEXT,
  description TEXT,
  timestamp TIMESTAMPTZ NOT NULL,
  recorded_by UUID REFERENCES profiles(id),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Farm Plans
CREATE TABLE IF NOT EXISTS farm_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES profiles(id),
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  land_area_hectare NUMERIC(6,2) NOT NULL,
  capital_estimate NUMERIC(12,2) NOT NULL,
  start_date DATE NOT NULL,
  location TEXT NOT NULL,
  harvest_date DATE,
  simulated_roi NUMERIC(5,2),
  simulated_total_cost NUMERIC(12,2),
  simulated_revenue NUMERIC(12,2),
  simulated_yield_kg NUMERIC(12,2),
  best_case_price NUMERIC(12,2),
  most_likely_price NUMERIC(12,2),
  worst_case_price NUMERIC(12,2),
  status TEXT DEFAULT 'planned',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Fresh Checks
CREATE TABLE IF NOT EXISTS fresh_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  product_id UUID REFERENCES products(id),
  commodity TEXT NOT NULL,
  image_url TEXT NOT NULL,
  freshness_score NUMERIC(5,1) NOT NULL,
  status freshness_level NOT NULL,
  spoilage_estimate_hours NUMERIC(5,1),
  color_score NUMERIC(5,1),
  texture_score NUMERIC(5,1),
  firmness_score NUMERIC(5,1),
  recommendation TEXT,
  recommendation_type TEXT,
  confidence NUMERIC(5,1),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Forum Threads
CREATE TABLE IF NOT EXISTS forum_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category forum_category NOT NULL,
  location TEXT,
  image_url TEXT,
  upvotes INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Forum Posts (replies)
CREATE TABLE IF NOT EXISTS forum_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  is_solution BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Forum Votes
CREATE TABLE IF NOT EXISTS forum_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  target_type TEXT NOT NULL CHECK (target_type IN ('thread', 'post')),
  target_id UUID NOT NULL,
  vote_value INTEGER NOT NULL CHECK (vote_value IN (-1, 1)),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, target_type, target_id)
);

-- Stock Items (Pengepul)
CREATE TABLE IF NOT EXISTS stock_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pengepul_id UUID NOT NULL REFERENCES profiles(id),
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  commodity_name TEXT NOT NULL,
  quantity_kg NUMERIC(10,2) NOT NULL,
  unit_price_buy NUMERIC(12,2) NOT NULL,
  unit_price_sell NUMERIC(12,2),
  supplier_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Stock Transactions
CREATE TABLE IF NOT EXISTS stock_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pengepul_id UUID NOT NULL REFERENCES profiles(id),
  type transaction_type NOT NULL,
  counterparty_id UUID NOT NULL REFERENCES profiles(id),
  commodity_id INTEGER NOT NULL REFERENCES commodities(id),
  commodity_name TEXT NOT NULL,
  quantity_kg NUMERIC(10,2) NOT NULL,
  price_per_kg NUMERIC(12,2) NOT NULL,
  total_amount NUMERIC(12,2) GENERATED ALWAYS AS (quantity_kg * price_per_kg) STORED,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'selesai',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Partner Farmers
CREATE TABLE IF NOT EXISTS partner_farmers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pengepul_id UUID NOT NULL REFERENCES profiles(id),
  farmer_id UUID NOT NULL REFERENCES profiles(id),
  commodity_id INTEGER REFERENCES commodities(id),
  status TEXT DEFAULT 'active',
  partnership_since DATE DEFAULT CURRENT_DATE,
  total_transactions NUMERIC(12,2) DEFAULT 0,
  last_transaction_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(pengepul_id, farmer_id)
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type alert_type NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_id UUID,
  related_type TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Blog Posts
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  author_id UUID REFERENCES profiles(id),
  read_time_minutes INTEGER DEFAULT 5,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Profiles: users can read all, update own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Bank Accounts: owner-only access
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can read bank accounts" ON bank_accounts FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Owners can insert bank accounts" ON bank_accounts FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Owners can delete bank accounts" ON bank_accounts FOR DELETE USING (auth.uid() = profile_id);

-- Commodities: public read
ALTER TABLE commodities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read commodities" ON commodities FOR SELECT USING (true);

-- Provinces: public read
ALTER TABLE provinces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read provinces" ON provinces FOR SELECT USING (true);

-- Price History: public read
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read price history" ON price_history FOR SELECT USING (true);

-- Predictions: public read
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read predictions" ON predictions FOR SELECT USING (true);

-- Alerts: role-scoped read
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can see alerts for their role" ON alerts FOR SELECT USING (
  target_role IS NULL OR auth.jwt() -> 'user_metadata' ->> 'role' = ANY(target_role::text[])
);

-- Products: read all active, seller manages own
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Sellers can insert products" ON products FOR INSERT WITH CHECK (seller_id = auth.uid());
CREATE POLICY "Sellers can update own products" ON products FOR UPDATE USING (seller_id = auth.uid());
CREATE POLICY "Sellers can delete own products" ON products FOR DELETE USING (seller_id = auth.uid());

-- Product Images: public read, owner write
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read product images" ON product_images FOR SELECT USING (true);
CREATE POLICY "Owners can insert images" ON product_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM products WHERE id = product_images.product_id AND seller_id = auth.uid())
);

-- Cart Items: owner-only
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage own cart" ON cart_items FOR ALL USING (user_id = auth.uid());

-- Wishlists: owner-only
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage own wishlist" ON wishlists FOR ALL USING (user_id = auth.uid());

-- Orders: buyer creates/reads, seller reads relevant
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers manage own orders" ON orders FOR ALL USING (buyer_id = auth.uid());
CREATE POLICY "Users can read orders involving them" ON orders FOR SELECT USING (
  buyer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM order_items WHERE order_id = orders.id AND seller_id = auth.uid())
);

-- Order Items: buyer and relevant seller read
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyer and seller can read items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = order_items.order_id AND buyer_id = auth.uid()) OR
  order_items.seller_id = auth.uid()
);

-- Payments: involved parties read
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Involved parties can read payments" ON payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE id = payments.order_id AND buyer_id = auth.uid())
);

-- Shipments: involved parties read
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Involved parties read shipments" ON shipments FOR SELECT USING (
  from_user_id = auth.uid() OR to_user_id = auth.uid()
);
CREATE POLICY "Involved parties insert shipments" ON shipments FOR INSERT WITH CHECK (from_user_id = auth.uid());

-- Traceability: public read
ALTER TABLE traceability_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read traceability" ON traceability_records FOR SELECT USING (true);

-- Farm Plans: farmer-only
ALTER TABLE farm_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers manage own plans" ON farm_plans FOR ALL USING (farmer_id = auth.uid());

-- Fresh Checks: owner-only
ALTER TABLE fresh_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage own fresh checks" ON fresh_checks FOR ALL USING (user_id = auth.uid());

-- Forum: public read, authenticated write
ALTER TABLE forum_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read threads" ON forum_threads FOR SELECT USING (true);
CREATE POLICY "Authenticated users create threads" ON forum_threads FOR INSERT WITH CHECK (author_id = auth.uid());
CREATE POLICY "Authors update threads" ON forum_threads FOR UPDATE USING (author_id = auth.uid());

ALTER TABLE forum_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read posts" ON forum_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users create posts" ON forum_posts FOR INSERT WITH CHECK (author_id = auth.uid());

ALTER TABLE forum_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own votes" ON forum_votes FOR ALL USING (user_id = auth.uid());

-- Stock Items: pengepul-only
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pengepul manage own stock" ON stock_items FOR ALL USING (pengepul_id = auth.uid());

-- Stock Transactions: pengepul-only
ALTER TABLE stock_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pengepul manage own transactions" ON stock_transactions FOR ALL USING (pengepul_id = auth.uid());

-- Partner Farmers: pengepul-only
ALTER TABLE partner_farmers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pengepul manage partners" ON partner_farmers FOR ALL USING (pengepul_id = auth.uid());

-- Notifications: owner-only
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage own notifications" ON notifications FOR ALL USING (user_id = auth.uid());

-- Blog: public read
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read blog posts" ON blog_posts FOR SELECT USING (true);

-- Contact: authenticated insert, public none
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit contact" ON contact_messages FOR INSERT WITH CHECK (true);

-- =============================================
-- REALTIME PUBLICATION
-- =============================================
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE price_history;
  ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
  ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  ALTER PUBLICATION supabase_realtime ADD TABLE shipments;
  ALTER PUBLICATION supabase_realtime ADD TABLE forum_threads;
  ALTER PUBLICATION supabase_realtime ADD TABLE alerts;
  ALTER PUBLICATION supabase_realtime ADD TABLE products;
  ALTER PUBLICATION supabase_realtime ADD TABLE stock_items;
EXCEPTION WHEN undefined_object THEN
  CREATE PUBLICATION supabase_realtime FOR TABLE
    price_history, notifications, orders, shipments,
    forum_threads, alerts, products, stock_items;
END $$;
