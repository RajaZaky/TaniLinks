import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import { getMyProducts, toggleProductActive, deleteProduct } from '../../services/supabase/farmer';

type Product = Awaited<ReturnType<typeof getMyProducts>>[number];

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');

export default function MyStorePage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    if (!user?.id) return;
    setIsLoading(true);
    getMyProducts(user.id)
      .then(setProducts)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { load(); }, [user?.id]);

  const handleToggle = async (product: Product) => {
    if (!user?.id || toggling) return;
    setToggling(product.id);
    try {
      await toggleProductActive(product.id, user.id, !product.is_active);
      setProducts((prev) => prev.map((p) => p.id === product.id ? { ...p, is_active: !p.is_active } : p));
    } catch { /* ignore */ }
    finally { setToggling(null); }
  };

  const handleDelete = async (productId: string) => {
    if (!user?.id || !confirm('Hapus produk ini?')) return;
    setDeleting(productId);
    try {
      await deleteProduct(productId, user.id);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch { /* ignore */ }
    finally { setDeleting(null); }
  };

  return (
    <div className="page-content" style={{ paddingBottom: 100 }}>
      <Topbar title="Produk Saya" breadcrumb={`${products.length} produk`} />

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button
          onClick={() => navigate(ROUTES.PETANI_SELLER_ORDERS)}
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 10,
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            color: 'var(--text)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          <i className="fas fa-receipt" style={{ color: '#f59e0b' }} />
          Pesanan Masuk
        </button>
        <button
          onClick={() => navigate(ROUTES.PETANI_ADD_PRODUCT)}
          style={{
            flex: 2, padding: '10px 14px', borderRadius: 10,
            border: 'none', background: 'var(--primary)',
            color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          <i className="fas fa-plus" /> Tambah Produk
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat produk...</div>
        </div>
      ) : products.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <i className="fas fa-box-open" style={{ fontSize: 48, color: '#cbd5e1', marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
            Belum ada produk
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
            Tambahkan produk pertama Anda untuk mulai berjualan.
          </div>
          <button
            onClick={() => navigate(ROUTES.PETANI_ADD_PRODUCT)}
            style={{
              background: 'var(--primary)', color: '#fff', border: 'none',
              borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Tambah Produk
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {products.map((product) => {
            const commodity = product.commodities as unknown as { name: string; icon: string } | null;
            return (
              <div key={product.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 10, background: '#f0fdf4',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0,
                  }}>
                    {commodity?.icon ?? '🌿'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                      {product.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span>{formatPrice(product.price)}/kg</span>
                      <span>·</span>
                      <span>Stok: {product.stock_kg} kg</span>
                      <span>·</span>
                      <span>{product.sold_count ?? 0} terjual</span>
                    </div>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                    background: product.is_active ? 'rgba(5,150,105,0.1)' : 'rgba(100,116,139,0.1)',
                    color: product.is_active ? '#059669' : '#64748b',
                  }}>
                    {product.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <div style={{ padding: '10px 16px', background: '#f8fafc', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => navigate(`/petani/my-store/${product.id}/edit`)}
                    style={{
                      flex: 1, padding: '7px', borderRadius: 7, border: '1px solid var(--border)',
                      background: '#fff', color: 'var(--text)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    <i className="fas fa-edit" style={{ marginRight: 4 }} />Edit
                  </button>
                  <button
                    onClick={() => handleToggle(product)}
                    disabled={toggling === product.id}
                    style={{
                      flex: 1, padding: '7px', borderRadius: 7, border: '1px solid var(--border)',
                      background: '#fff', color: product.is_active ? '#64748b' : '#059669',
                      fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    <i className={`fas fa-${product.is_active ? 'eye-slash' : 'eye'}`} style={{ marginRight: 4 }} />
                    {product.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    disabled={deleting === product.id}
                    style={{
                      padding: '7px 12px', borderRadius: 7, border: '1px solid #fecaca',
                      background: '#fff', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
