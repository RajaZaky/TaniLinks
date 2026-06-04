import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { StatCard } from '../../components/shared/StatCard';
import { formatPrice } from '../../config/constants';
import { useToast } from '../../hooks/useToast';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { ROUTES } from '../../config/routes';
import { fetchMarketplaceProducts } from '../../services/supabase/marketplace';
import { getMyOrders, getOrderCount } from '../../services/supabase/buyer';

type Product = Awaited<ReturnType<typeof fetchMarketplaceProducts>>[number];
type Order = Awaited<ReturnType<typeof getMyOrders>>[number];

const STATUS_BADGE: Record<string, React.CSSProperties> = {
  diproses:   { background: '#dbeafe', color: '#1d4ed8' },
  confirmed:  { background: '#dbeafe', color: '#1d4ed8' },
  dikirim:    { background: '#fef3c7', color: '#92400e' },
  assigned:   { background: '#fef3c7', color: '#92400e' },
  picked_up:  { background: '#fef3c7', color: '#92400e' },
  selesai:    { background: '#d1fae5', color: '#065f46' },
  delivered:  { background: '#d1fae5', color: '#065f46' },
  dibatalkan: { background: '#fee2e2', color: '#991b1b' },
  cancelled:  { background: '#fee2e2', color: '#991b1b' },
};
const STATUS_LABEL: Record<string, string> = {
  confirmed: 'Diproses', assigned: 'Dikirim', picked_up: 'Dikirim',
  delivered: 'Selesai', cancelled: 'Dibatalkan',
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function DashboardBuyer() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const user = useAuthStore((s) => s.user);
  const addItem = useCartStore((s) => s.addItem);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);

  useEffect(() => {
    fetchMarketplaceProducts({ limit: 12 })
      .then(setProducts)
      .catch(() => {})
      .finally(() => setIsLoadingProducts(false));
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    getMyOrders(user.id)
      .then((orders) => {
        setRecentOrders(orders.slice(0, 5));
        setOrderCount(orders.length);
      })
      .catch(() => {})
      .finally(() => setIsLoadingOrders(false));
    getOrderCount(user.id).then(setOrderCount).catch(() => {});
  }, [user?.id]);

  const handleBuy = (product: Product) => {
    const commodity = product.commodities as unknown as { icon?: string } | null;
    addItem({
      productId: product.id,
      name: product.name,
      icon: commodity?.icon ?? '🌿',
      price: product.price,
      quantity: 1,
      location: product.location ?? '',
      freshness: product.freshness_score ?? 90,
    });
    showToast(`${product.name} ditambahkan ke keranjang`, 'success');
    navigate(ROUTES.BUYER_KERANJANG);
  };

  const filteredProducts = products.filter((p) =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    ((p.profiles as unknown as { full_name?: string } | null)?.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (p.location ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const inTransitCount = recentOrders.filter((o) => {
    const s = (o.shipments as unknown as { status: string }[] | null)?.[0]?.status ?? o.status;
    return ['assigned', 'picked_up', 'dikirim'].includes(s);
  }).length;

  const totalSpend = recentOrders.reduce((s, o) => s + (o.total ?? 0), 0);

  return (
    <>
      <Topbar title="Dashboard Buyer" breadcrumb="Ringkasan" breadcrumbHighlight="belanja">
        <div className="search-box">
          <i className="fas fa-search" style={{ color: 'var(--text-muted)', fontSize: 13 }} />
          <input type="text" placeholder="Cari produk..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </Topbar>

      <div className="page-content">
        {/* Stat Cards */}
        <div className="stats-grid">
          <StatCard icon="fas fa-shopping-bag" iconBg="#dbeafe" iconColor="#3b82f6" value={String(orderCount)} label="Total Pesanan" />
          <StatCard icon="fas fa-truck" iconBg="#fef3c7" iconColor="#d97706" value={String(inTransitCount)} label="Dalam Pengiriman" />
          <StatCard icon="fas fa-wallet" iconBg="#d1fae5" iconColor="#059669" value={totalSpend > 0 ? `Rp ${(totalSpend / 1_000_000).toFixed(1)}M` : 'Rp 0'} label="Total Belanja" />
          <StatCard icon="fas fa-store" iconBg="#ede9fe" iconColor="#7c3aed" value={String(products.length)} label="Produk Tersedia" />
        </div>

        {/* Product Grid */}
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="card-header">
            <h3><i className="fas fa-store" style={{ color: '#3b82f6', marginRight: 8, fontSize: 14 }} />Produk Tersedia</h3>
            <span className="card-action" onClick={() => navigate(ROUTES.BUYER_MARKETPLACE)} style={{ cursor: 'pointer' }}>
              Lihat Semua <i className="fas fa-arrow-right" style={{ fontSize: 10, marginLeft: 4 }} />
            </span>
          </div>

          {isLoadingProducts ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>
              <i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }} />Memuat produk...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>
              <i className="fas fa-search" style={{ fontSize: 24, display: 'block', marginBottom: 8 }} />
              {search ? `Tidak ada produk untuk "${search}"` : 'Belum ada produk tersedia'}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
              {filteredProducts.slice(0, 8).map((product) => {
                const commodity = product.commodities as unknown as { icon?: string; name?: string } | null;
                const seller = product.profiles as unknown as { full_name?: string; location_province?: string } | null;
                return (
                  <div
                    key={product.id}
                    onClick={() => navigate(`/buyer/marketplace/${product.id}`)}
                    style={{
                      background: 'var(--bg)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)', padding: 12, cursor: 'pointer',
                      transition: 'all .15s ease', display: 'flex', flexDirection: 'column',
                    }}
                  >
                    <div style={{ fontSize: 36, textAlign: 'center', marginBottom: 8, lineHeight: 1 }}>
                      {commodity?.icon ?? '🌿'}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2, lineHeight: 1.3 }}>{product.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>
                      <i className="fas fa-user" style={{ fontSize: 9, marginRight: 3 }} />
                      {seller?.full_name ?? 'Petani'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                      <span style={{ color: '#f59e0b', fontSize: 11 }}>
                        {'★'.repeat(Math.min(5, Math.floor(product.rating ?? 4)))}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                        {(product.rating ?? 0).toFixed(1)}
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                        {product.sold_count ?? 0} terjual
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: '#3b82f6', marginBottom: 8 }}>
                      {formatPrice(product.price)}<span style={{ fontSize: 10, fontWeight: 400, color: 'var(--text-muted)' }}>/kg</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleBuy(product); }}
                      style={{
                        marginTop: 'auto', width: '100%', padding: '7px 0',
                        borderRadius: 6, border: 'none', background: '#3b82f6', color: '#fff',
                        fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      }}
                    >
                      <i className="fas fa-shopping-cart" style={{ fontSize: 11 }} /> Beli
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-clipboard-list" style={{ color: '#3b82f6', marginRight: 8, fontSize: 14 }} />Pesanan Terbaru</h3>
            <span className="card-action" onClick={() => navigate(ROUTES.BUYER_PESANAN)} style={{ cursor: 'pointer' }}>
              Lihat Semua <i className="fas fa-arrow-right" style={{ fontSize: 10, marginLeft: 4 }} />
            </span>
          </div>

          {isLoadingOrders ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
              <i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }} />Memuat pesanan...
            </div>
          ) : recentOrders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
              Belum ada pesanan. <span
                onClick={() => navigate(ROUTES.BUYER_MARKETPLACE)}
                style={{ color: '#3b82f6', cursor: 'pointer', fontWeight: 600 }}
              >Mulai belanja →</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tanggal</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const shipStatus = (order.shipments as unknown as { status: string }[] | null)?.[0]?.status ?? order.status;
                    const label = STATUS_LABEL[shipStatus] ?? shipStatus;
                    const badge = STATUS_BADGE[shipStatus] ?? { background: '#f1f5f9', color: '#64748b' };
                    return (
                      <tr key={order.id} style={{ cursor: 'pointer' }} onClick={() => navigate(ROUTES.BUYER_PESANAN)}>
                        <td style={{ fontWeight: 600, fontSize: 12 }}>#{order.id.slice(0, 8).toUpperCase()}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(order.created_at)}</td>
                        <td style={{ fontWeight: 700, fontSize: 13 }}>{formatPrice(order.total ?? 0)}</td>
                        <td>
                          <span style={{ ...badge, padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
