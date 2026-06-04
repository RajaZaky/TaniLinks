-- Jalankan query ini di Supabase Dashboard → SQL Editor
-- untuk mengisi data kategori komoditas utama.

-- Bersihkan data lama jika ada
TRUNCATE TABLE commodities CASCADE;

-- Masukkan 5 kategori komoditas
INSERT INTO commodities (id, name, icon, color, bg_color, category)
VALUES
  (1, 'Sayuran', '🥬', '#16a34a', '#f0fdf4', 'sayuran'),
  (2, 'Biji-bijian', '🌾', '#ca8a04', '#fefce8', 'biji'),
  (3, 'Buah-buahan', '🥭', '#ea580c', '#fff7ed', 'buah'),
  (4, 'Umbi-umbian', '🥔', '#854d0e', '#fefce8', 'umbi'),
  (5, 'Rempah-rempah', '🫚', '#b45309', '#fffbeb', 'rempah');
