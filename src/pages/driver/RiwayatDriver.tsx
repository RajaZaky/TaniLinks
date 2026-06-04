import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../config/supabase';

interface DeliveryRecord {
  id: string;
  commodity: string;
  quantity_kg: number;
  origin: string;
  destination: string;
  delivered_at: string;
  fee: number;
  date: string;
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const formatDateKey = (d: string) => new Date(d).toISOString().split('T')[0];

const groupByDate = (items: DeliveryRecord[]) => {
  const groups: Record<string, DeliveryRecord[]> = {};
  items.forEach((item) => {
    const key = formatDateKey(item.delivered_at);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });
  return groups;
};

export default function RiwayatDriver() {
  const user = useAuthStore((s) => s.user);
  const [records, setRecords] = useState<DeliveryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const fetchShipments = async () => {
      try {
        const { data } = await supabase
          .from('shipments')
          .select(`
            id,
            commodity,
            quantity_kg,
            origin,
            destination,
            delivered_at,
            orders ( shipping_cost )
          `)
          .eq('driver_id', user.id)
          .eq('status', 'delivered')
          .order('delivered_at', { ascending: false })
          .limit(50);

        const mapped: DeliveryRecord[] = (data ?? []).map((s) => ({
          id: s.id,
          commodity: s.commodity ?? 'Komoditas',
          quantity_kg: s.quantity_kg ?? 0,
          origin: s.origin ?? '-',
          destination: s.destination ?? '-',
          delivered_at: s.delivered_at ?? new Date().toISOString(),
          date: formatDateKey(s.delivered_at ?? new Date().toISOString()),
          fee: ((s.orders as unknown as { shipping_cost?: number } | null)?.shipping_cost) ?? 0,
        }));
        setRecords(mapped);
      } catch {
        // Fallback or ignore
      } finally {
        setIsLoading(false);
      }
    };
    fetchShipments();
  }, [user?.id]);

  const grouped = groupByDate(records);
  const totalEarnings = records.reduce((s, r) => s + r.fee, 0);

  if (isLoading) {
    return (
      <div className="page-content">
        <Topbar title="Riwayat Pengiriman" breadcrumb="Driver · Riwayat" />
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat riwayat...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <Topbar title="Riwayat Pengiriman" breadcrumb="Driver · Riwayat" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL PENGIRIMAN</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>{records.length}</div>
        </div>
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL PENDAPATAN</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#059669' }}>
            Rp {totalEarnings.toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <i className="fas fa-history" style={{ fontSize: 40, color: '#cbd5e1', marginBottom: 12 }} />
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Belum ada riwayat</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Selesaikan pengiriman pertama Anda!</div>
        </div>
      ) : (
        Object.entries(grouped).map(([dateKey, orders]) => (
          <div key={dateKey} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10, padding: '0 4px' }}>
              {formatDate(orders[0].delivered_at)} · Rp {orders.reduce((s, o) => s + o.fee, 0).toLocaleString('id-ID')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {orders.map((order) => (
                <div key={order.id} className="card" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                        {order.commodity} · {order.quantity_kg} kg
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        #{order.id.slice(0, 8).toUpperCase()}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#059669' }}>
                        +Rp {order.fee.toLocaleString('id-ID')}
                      </div>
                      <div style={{ fontSize: 12, color: '#059669' }}>✓ Terkirim</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                    <i className="fas fa-map-marker-alt" style={{ color: '#059669', marginRight: 4 }} />{order.origin}
                    {' → '}
                    <i className="fas fa-flag-checkered" style={{ color: '#dc2626', marginRight: 4 }} />{order.destination}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
