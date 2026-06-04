-- ============================================================
-- SQL PATCH: Memperbaiki RLS Recursion, Izin Driver, & Farmer Orders
-- Jalankan query ini di Supabase Dashboard -> SQL Editor
-- ============================================================

-- ==========================================
-- 1. PERBAIKI RLS RECURSION & MAPPING ORDERS
-- ==========================================

-- Hapus policy lama yang menyebabkan rekursi
DROP POLICY IF EXISTS "Users can read orders involving them" ON orders;
DROP POLICY IF EXISTS "Buyer and seller can read items" ON order_items;

-- Buat fungsi helper SECURITY DEFINER untuk memotong rekursi RLS
CREATE OR REPLACE FUNCTION is_order_buyer(order_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM orders WHERE id = order_uuid AND buyer_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION is_order_seller(order_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM order_items WHERE order_id = order_uuid AND seller_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql;

-- Daftarkan kembali policy baru menggunakan fungsi helper tersebut
CREATE POLICY "Users can read orders involving them" ON orders 
FOR SELECT USING (
  buyer_id = auth.uid() OR is_order_seller(id, auth.uid())
);

CREATE POLICY "Buyer and seller can read items" ON order_items 
FOR SELECT USING (
  is_order_buyer(order_id, auth.uid()) OR seller_id = auth.uid()
);

-- Tambahkan policy INSERT untuk order_items agar pembeli bisa memasukkan item pesanan
DROP POLICY IF EXISTS "Buyers can insert order items" ON order_items;
CREATE POLICY "Buyers can insert order items" ON order_items 
FOR INSERT WITH CHECK (
  is_order_buyer(order_id, auth.uid())
);


-- ==========================================
-- 2. TAMBAH POLICY SELECT UNTUK AKSES DRIVER
-- ==========================================

-- Izinkan driver melihat order yang belum diambil (available) atau yang ditugaskan ke mereka (assigned)
DROP POLICY IF EXISTS "Drivers can view available or assigned orders" ON orders;
CREATE POLICY "Drivers can view available or assigned orders" ON orders 
FOR SELECT USING (
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'driver'
    ) 
    AND status = 'confirmed' 
    AND driver_id IS NULL
  )
  OR driver_id = auth.uid()
);

-- Izinkan driver melihat order_items untuk order yang tersedia/ditugaskan ke mereka
DROP POLICY IF EXISTS "Drivers can view order items" ON order_items;
CREATE POLICY "Drivers can view order items" ON order_items 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders 
    WHERE id = order_items.order_id 
      AND (
        (driver_id IS NULL AND status = 'confirmed') 
        OR driver_id = auth.uid()
      )
  )
);

-- Izinkan driver melihat shipments yang menunggu driver
DROP POLICY IF EXISTS "Involved parties read shipments" ON shipments;
CREATE POLICY "Involved parties read shipments" ON shipments 
FOR SELECT USING (
  from_user_id = auth.uid() 
  OR to_user_id = auth.uid() 
  OR driver_id = auth.uid()
  OR (
    status = 'waiting_driver' 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'driver'
    )
  )
);


-- ==========================================
-- 3. TAMBAH POLICY UPDATE UNTUK AKSES DRIVER (AMBIL & UPDATE STATUS)
-- ==========================================

-- Izinkan driver meng-update order (ketika mengklaim order atau mengubah status ke dikirim/selesai)
DROP POLICY IF EXISTS "Drivers can update orders" ON orders;
CREATE POLICY "Drivers can update orders" ON orders 
FOR UPDATE USING (
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'driver'
    )
    AND status = 'confirmed'
    AND driver_id IS NULL
  )
  OR driver_id = auth.uid()
)
WITH CHECK (
  driver_id = auth.uid()
);

-- Izinkan driver meng-update shipment (ketika mengklaim shipment atau mengubah status ke picked_up/delivered)
DROP POLICY IF EXISTS "Drivers can update shipments" ON shipments;
CREATE POLICY "Drivers can update shipments" ON shipments 
FOR UPDATE USING (
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'driver'
    )
    AND status = 'waiting_driver'
    AND driver_id IS NULL
  )
  OR driver_id = auth.uid()
)
WITH CHECK (
  driver_id = auth.uid()
);


-- ==========================================
-- 4. PERBAIKI DATA HISTORI KELUAR DI DASHBOARD PETANI
-- ==========================================

-- Isi kolom seller_id pada tabel order_items untuk order lama agar muncul di dashboard petani
UPDATE order_items
SET seller_id = products.seller_id
FROM products
WHERE order_items.product_id = products.id
AND order_items.seller_id IS NULL;
