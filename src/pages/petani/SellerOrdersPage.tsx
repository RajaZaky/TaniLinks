import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { getMyProductOrders } from '../../services/supabase/farmer';

type OrderItem = Awaited<ReturnType<typeof getMyProductOrders>>[number];

const STATUS_LABEL: Record<string, string> = {
  confirmed: 'Dikonfirmasi', waiting_driver: 'Menunggu Driver',
  assigned: 'Driver Ditugaskan', picked_up: 'Diambil Driver',
  in_transit: 'Dalam Perjalanan', delivered: 'Terkirim',
  cancelled: 'Dibatalkan',
};
const STATUS_COLOR: Record<string, string> = {
  confirmed: '#f59e0b', waiting_driver: '#f59e0b',
  assigned: '#3b82f6', picked_up: '#3b82f6', in_transit: '#3b82f6',
  delivered: '#059669', cancelled: '#dc2626',
};

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');
const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function SellerOrdersPage() {
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    getMyProductOrders(user.id)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [user?.id]);

  const totalRevenue = orders.reduce((s, o) => s + (o.subtotal ?? 0), 0);

  return (
    <div className="page-content">
      <Topbar title="Pesanan Masuk" breadcrumb={`${orders.length} pesanan`} />

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL PESANAN</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>{orders.length}</div>
        </div>
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL PENDAPATAN</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#059669' }}>{formatPrice(totalRevenue)}</div>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat pesanan...</div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <i className="fas fa-inbox" style={{ fontSize: 48, color: '#cbd5e1', marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>Belum ada pesanan</div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>Pesanan akan muncul di sini saat buyer memesan produk Anda.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((item) => {
            const order = item.orders as unknown as {
              id: string; status: string; created_at: string; shipping_address: Record<string, string>;
              profiles: { full_name: string } | null;
              shipments: { status: string }[];
            } | null;
            const shipmentStatus = order?.shipments?.[0]?.status ?? order?.status ?? 'confirmed';
            const statusLabel = STATUS_LABEL[shipmentStatus] ?? shipmentStatus;
            const statusColor = STATUS_COLOR[shipmentStatus] ?? '#64748b';
            const buyerName = (order?.profiles as { full_name: string } | null)?.full_name ?? 'Buyer';
            const addr = order?.shipping_address;
            const addrStr = addr ? [addr.city, addr.province].filter(Boolean).join(', ') : '-';

            return (
              <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '10px 16px', background: '#f8fafc', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                      #{(order?.id ?? item.id).slice(0, 8).toUpperCase()}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>
                      {order?.created_at ? formatDate(order.created_at) : '-'}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20, background: statusColor + '20', color: statusColor }}>
                    {statusLabel}
                  </span>
                </div>
                <div style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                        {item.product_name} · {item.quantity_kg} kg
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        <i className="fas fa-user" style={{ marginRight: 4 }} />{buyerName}
                        <span style={{ margin: '0 6px' }}>·</span>
                        <i className="fas fa-map-marker-alt" style={{ marginRight: 4 }} />{addrStr}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#059669' }}>{formatPrice(item.subtotal ?? 0)}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatPrice(item.price_per_unit ?? 0)}/kg</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
