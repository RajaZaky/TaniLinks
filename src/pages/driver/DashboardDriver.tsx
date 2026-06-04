import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import { setDriverOnline, fetchAvailableOrders, acceptOrder } from '../../services/supabase/driver';
import { estimateDeliveryFee } from '../../utils/routing';
import { supabase } from '../../config/supabase';
import type { VehicleType } from '../../types/models';

interface DriverStats {
  total_deliveries: number;
  total_earnings: number;
  rating: number;
  is_online: boolean;
}

interface OrderCard {
  id: string;
  commodity: string;
  quantity_kg: number;
  pickup_address: string;
  destination_address: string;
  distance_km: number;
  eta_minutes: number;
  fee: number;
  requires_cooler: boolean;
  freshness_pickup: number;
  freshness_arrival: number;
}

function formatAddress(addr: unknown): string {
  if (!addr) return '-';
  if (typeof addr === 'string') return addr;
  const a = addr as Record<string, string>;
  return [a.city, a.province].filter(Boolean).join(', ');
}

export default function DashboardDriver() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [stats, setStats] = useState<DriverStats>({
    total_deliveries: 0, total_earnings: 0, rating: 5.0, is_online: false,
  });
  const [previewOrders, setPreviewOrders] = useState<OrderCard[]>([]);

  // Fetch driver stats
  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from('drivers')
      .select('total_deliveries, total_earnings, rating, is_online')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) { setStats(data); setIsOnline(data.is_online); }
      });
  }, [user?.id]);

  // Fetch preview of available orders (max 2) when online
  useEffect(() => {
    if (!isOnline) { setPreviewOrders([]); return; }
    fetchAvailableOrders().then((data) => {
      const mapped = (data as unknown[]).slice(0, 2).map((raw) => {
        const o = raw as Record<string, unknown>;
        const items = (o.order_items as unknown[]) ?? [];
        const firstItem = items[0] as Record<string, unknown> | undefined;
        const product = firstItem?.products as Record<string, unknown> | undefined;
        const shipments = (o.shipments as unknown[]) ?? [];
        const shipment = shipments[0] as Record<string, unknown> | undefined;
        const qty = items.reduce((s: number, i) => s + ((i as Record<string, unknown>).quantity_kg as number ?? 0), 0);
        const distKm = (shipment?.road_distance_km as number) ?? 0;
        const vt = (o.vehicle_type as VehicleType) ?? 'pickup';
        return {
          id: o.id as string,
          commodity: (product?.name as string) ?? 'Komoditas',
          quantity_kg: qty,
          pickup_address: (product?.location as string) ?? '-',
          destination_address: formatAddress(o.shipping_address),
          distance_km: distKm,
          eta_minutes: Math.round((distKm / 45) * 60),
          fee: estimateDeliveryFee(distKm, vt),
          requires_cooler: vt === 'cooler_truck',
          freshness_pickup: 95,
          freshness_arrival: Math.max(70, 95 - distKm * 0.5),
        };
      });
      setPreviewOrders(mapped);
    }).catch(() => {});
  }, [isOnline]);

  const handleToggleOnline = async () => {
    if (!user?.id || isToggling) return;
    setIsToggling(true);
    try {
      await setDriverOnline(user.id, !isOnline);
      setIsOnline((prev) => !prev);
    } catch {
      // keep current state on error
    } finally {
      setIsToggling(false);
    }
  };

  const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');
  const getRiskColor = (score: number) =>
    score >= 85 ? '#059669' : score >= 70 ? '#f59e0b' : '#dc2626';

  return (
    <div className="page-content">
      <Topbar title="Driver" breadcrumb="Dashboard" />

      {/* Online/Offline Toggle */}
      <div style={{
        background: isOnline
          ? 'linear-gradient(135deg, #059669, #10b981)'
          : 'linear-gradient(135deg, #475569, #64748b)',
        borderRadius: 16, padding: '20px 24px', marginBottom: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: '#fff',
        boxShadow: isOnline ? '0 4px 20px rgba(5,150,105,0.3)' : 'none',
        transition: 'all 0.3s ease',
      }}>
        <div>
          <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 4 }}>Status Anda</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {isToggling ? 'Mengubah...' : isOnline ? 'ONLINE' : 'OFFLINE'}
          </div>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
            {isOnline ? 'Anda menerima order baru' : 'Aktifkan untuk menerima order'}
          </div>
        </div>
        <button
          onClick={handleToggleOnline}
          disabled={isToggling}
          style={{
            width: 60, height: 32, borderRadius: 16,
            background: isOnline ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.15)',
            border: '2px solid rgba(255,255,255,0.5)',
            cursor: isToggling ? 'not-allowed' : 'pointer',
            position: 'relative', transition: 'all 0.3s ease',
          }}
        >
          <div style={{
            width: 24, height: 24, borderRadius: '50%', background: '#fff',
            position: 'absolute', top: 2,
            left: isOnline ? 30 : 2,
            transition: 'left 0.3s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }} />
        </button>
      </div>

      {/* Today Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
        {[
          {
            label: 'Pendapatan', icon: 'fas fa-wallet', color: '#059669',
            value: formatPrice(stats.total_earnings),
          },
          {
            label: 'Pengiriman', icon: 'fas fa-check-circle', color: '#3b82f6',
            value: `${stats.total_deliveries} Order`,
          },
          {
            label: 'Rating', icon: 'fas fa-star', color: '#f59e0b',
            value: `${stats.rating?.toFixed(1)} ⭐`,
          },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: '14px 12px', textAlign: 'center' }}>
            <i className={stat.icon} style={{ fontSize: 18, color: stat.color, marginBottom: 6, display: 'block' }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Available Orders */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
            Order Tersedia
            {isOnline && (
              <span style={{
                display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
                background: '#059669', marginLeft: 8,
              }} />
            )}
          </h3>
          <button
            onClick={() => navigate(ROUTES.DRIVER_ORDERS)}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}
          >
            Lihat Semua
          </button>
        </div>

        {!isOnline ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <i className="fas fa-power-off" style={{ fontSize: 40, color: 'var(--text-muted)', marginBottom: 12 }} />
            <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Aktifkan status <strong>Online</strong> untuk melihat order tersedia
            </div>
          </div>
        ) : previewOrders.length === 0 ? (
          <div className="card" style={{ padding: 28, textAlign: 'center' }}>
            <i className="fas fa-inbox" style={{ fontSize: 32, color: '#cbd5e1', marginBottom: 10 }} />
            <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Belum ada order saat ini</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {previewOrders.map((order) => (
              <div key={order.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', background: 'rgba(5,150,105,0.1)', padding: '2px 8px', borderRadius: 4 }}>
                      #{order.id}
                    </span>
                    {order.requires_cooler && (
                      <span style={{ fontSize: 11, color: '#3b82f6', background: 'rgba(59,130,246,0.1)', padding: '2px 8px', borderRadius: 4 }}>
                        <i className="fas fa-snowflake" /> Cooler
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>
                    {order.commodity} · {order.quantity_kg.toLocaleString('id-ID')} kg
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <i className="fas fa-map-marker-alt" style={{ color: '#059669', marginTop: 2, width: 14 }} />
                      <span>Pickup: {order.pickup_address}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                      <i className="fas fa-flag-checkered" style={{ color: '#dc2626', marginTop: 2, width: 14 }} />
                      <span>Drop: {order.destination_address}</span>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '10px 16px', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>
                        <i className="fas fa-route" style={{ marginRight: 4 }} />{order.distance_km} km
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        <i className="fas fa-clock" style={{ marginRight: 4 }} />±{order.eta_minutes} mnt
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      <span style={{ color: getRiskColor(order.freshness_arrival), fontWeight: 600 }}>
                        {order.freshness_pickup}% → {order.freshness_arrival}%
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                      {formatPrice(order.fee)}
                    </div>
                    <button
                      onClick={async () => {
                        if (!user?.id || accepting) return;
                        setAccepting(order.id);
                        try {
                          await acceptOrder(order.id, user.id);
                          navigate(ROUTES.DRIVER_ACTIVE);
                        } catch { setAccepting(null); }
                      }}
                      disabled={!!accepting}
                      style={{
                        background: 'var(--primary)', color: '#fff', border: 'none',
                        borderRadius: 8, padding: '8px 16px', fontSize: 13,
                        fontWeight: 600, cursor: accepting ? 'not-allowed' : 'pointer',
                        opacity: accepting && accepting !== order.id ? 0.5 : 1,
                      }}
                    >
                      {accepting === order.id ? 'Mengambil...' : 'Ambil Order'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
