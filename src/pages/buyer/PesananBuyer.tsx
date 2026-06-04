import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { getMyOrders } from '../../services/supabase/buyer';

type FilterStatus = 'semua' | 'diproses' | 'dikirim' | 'selesai' | 'dibatalkan';

const STATUS_LABEL: Record<string, string> = {
  diproses: 'Diproses', confirmed: 'Dikonfirmasi', assigned: 'Driver Ditugaskan',
  dikirim: 'Dikirim', picked_up: 'Diambil Driver', selesai: 'Selesai',
  delivered: 'Terkirim', dibatalkan: 'Dibatalkan', cancelled: 'Dibatalkan',
};

const STATUS_COLOR: Record<string, string> = {
  diproses: '#f59e0b', confirmed: '#f59e0b', assigned: '#3b82f6',
  dikirim: '#3b82f6', picked_up: '#3b82f6', selesai: '#059669',
  delivered: '#059669', dibatalkan: '#dc2626', cancelled: '#dc2626',
};

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');
const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export default function PesananBuyer() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [orders, setOrders] = useState<ReturnType<typeof getMyOrders> extends Promise<infer T> ? T : never>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('semua');

  useEffect(() => {
    if (!user?.id) return;
    getMyOrders(user.id)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [user?.id]);

  const filtered = filter === 'semua'
    ? orders
    : orders.filter((o) => {
        const s = o.status;
        if (filter === 'diproses') return ['diproses', 'confirmed'].includes(s);
        if (filter === 'dikirim') return ['dikirim', 'assigned', 'picked_up'].includes(s);
        if (filter === 'selesai') return ['selesai', 'delivered'].includes(s);
        if (filter === 'dibatalkan') return ['dibatalkan', 'cancelled'].includes(s);
        return true;
      });

  return (
    <div className="page-content">
      <Topbar title="Pesanan Saya" breadcrumb="Riwayat" />

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        {(['semua', 'diproses', 'dikirim', 'selesai', 'dibatalkan'] as FilterStatus[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              whiteSpace: 'nowrap',
              border: filter === f ? 'none' : '1px solid var(--border)',
              background: filter === f ? 'var(--primary)' : 'var(--bg-card)',
              color: filter === f ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer', flexShrink: 0,
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat pesanan...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-box-open" style={{ fontSize: 48, marginBottom: 16, color: '#cbd5e1' }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
            Belum ada pesanan
          </div>
          <div style={{ fontSize: 14 }}>Pesanan Anda akan muncul di sini setelah checkout.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((order) => {
            const shipment = (order.shipments as unknown as { status: string; driver_id: string | null; profiles?: { full_name: string } | null }[] | null)?.[0];
            const statusKey = shipment?.status ?? order.status;
            const statusLabel = STATUS_LABEL[statusKey] ?? statusKey;
            const statusColor = STATUS_COLOR[statusKey] ?? '#64748b';
            const items = order.order_items as unknown as { product_name: string; quantity_kg: number }[];
            const itemSummary = items?.map((i) => `${i.product_name} (${i.quantity_kg} kg)`).join(', ') ?? '-';

            return (
              <div
              key={order.id}
              className="card"
              onClick={() => navigate(`/buyer/pesanan/${order.id}`)}
              style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', transition: 'box-shadow 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)')}
              onMouseLeave={(e) => (e.currentTarget.style.boxShadow = '')}
            >
                {/* Header */}
                <div style={{ padding: '10px 16px', background: '#f8fafc', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                    #{order.id.slice(0, 8).toUpperCase()}
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20,
                    background: statusColor + '20', color: statusColor,
                  }}>
                    {statusLabel}
                  </span>
                </div>

                {/* Body */}
                <div style={{ padding: '12px 16px' }}>
                  <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 6, fontWeight: 500 }}>
                    {itemSummary}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                    {formatDate(order.created_at)}
                    {shipment?.profiles && (
                      <span style={{ marginLeft: 8 }}>
                        · <i className="fas fa-truck" style={{ marginRight: 4 }} />
                        {(shipment.profiles as { full_name: string }).full_name}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                      {formatPrice(order.total)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {String(order.payment_method).toUpperCase()}
                      </div>
                      <i className="fas fa-chevron-right" style={{ fontSize: 12, color: 'var(--text-muted)' }} />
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
