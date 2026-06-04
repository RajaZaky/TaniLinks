import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import { getMyProducts, updateProduct, getAllCommodities } from '../../services/supabase/farmer';

type Commodity = { id: number; name: string; icon: string; category: string };

export default function EditProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    commodity_id: '',
    price: '',
    stock_kg: '',
    description: '',
    location: '',
    freshness_score: '90',
  });

  useEffect(() => {
    if (!user?.id || !productId) return;
    Promise.all([
      getMyProducts(user.id),
      getAllCommodities(),
    ]).then(([products, comms]) => {
      setCommodities(comms as Commodity[]);
      const product = products.find((p) => p.id === productId);
      if (product) {
        setForm({
          name: product.name ?? '',
          commodity_id: String((product.commodities as unknown as { id: number } | null)?.id ?? ''),
          price: String(product.price ?? ''),
          stock_kg: String(product.stock_kg ?? ''),
          description: '',
          location: product.location ?? '',
          freshness_score: String(product.freshness_score ?? 90),
        });
      }
    }).catch(() => { })
      .finally(() => setIsFetching(false));
  }, [user?.id, productId]);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id || !productId) return;
    setIsLoading(true);
    setError(null);
    try {
      await updateProduct(productId, user.id, {
        name: form.name,
        commodity_id: Number(form.commodity_id),
        price: Number(form.price),
        stock_kg: Number(form.stock_kg),
        description: form.description || undefined,
        location: form.location,
        freshness_score: Number(form.freshness_score) || 90,
      });
      navigate(ROUTES.PETANI_MY_STORE);
    } catch (err: any) {
      setError(err?.message || 'Gagal menyimpan perubahan.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="page-content">
        <Topbar title="Edit Produk" breadcrumb="Toko Saya" />
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingBottom: 100 }}>
      <Topbar title="Edit Produk" breadcrumb="Toko Saya" />

      {error && (
        <div style={{ background: '#fef2f2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ padding: '16px 18px', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 14 }}>
            <i className="fas fa-edit" style={{ marginRight: 6, color: 'var(--primary)' }} />
            Edit Informasi Produk
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Komoditas</label>
            <select
              value={form.commodity_id}
              onChange={(e) => set('commodity_id', e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', background: 'var(--bg-card)', color: 'var(--text)' }}
            >
              <option value="">Pilih komoditas...</option>
              {commodities.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Nama Produk</label>
            <input
              value={form.name} onChange={(e) => set('name', e.target.value)} required
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Harga /kg (Rp)</label>
              <input
                type="number" min="0" value={form.price}
                onChange={(e) => set('price', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Stok (kg)</label>
              <input
                type="number" min="0" value={form.stock_kg}
                onChange={(e) => set('stock_kg', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Lokasi Lahan / Pickup</label>
            <input
              value={form.location} onChange={(e) => set('location', e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Deskripsi</label>
            <textarea
              value={form.description} onChange={(e) => set('description', e.target.value)}
              rows={3}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
              FreshScore ({form.freshness_score})
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="range" min="0" max="100" value={form.freshness_score}
                onChange={(e) => set('freshness_score', e.target.value)}
                style={{ flex: 1 }}
              />
              <span style={{
                fontSize: 15, fontWeight: 800, minWidth: 32,
                color: Number(form.freshness_score) >= 85 ? '#059669' : Number(form.freshness_score) >= 70 ? '#f59e0b' : '#dc2626',
              }}>
                {form.freshness_score}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => navigate(ROUTES.PETANI_MY_STORE)}
            style={{ flex: 1, padding: '13px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isLoading}
            style={{ flex: 2, padding: '13px', borderRadius: 12, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 15, fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1 }}
          >
            {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
