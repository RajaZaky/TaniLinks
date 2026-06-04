import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import {
  fetchAvailableOrders,
  fetchDriverVehicle,
} from '../../services/supabase/driver';
import { estimateDeliveryFee, VEHICLE_CAPACITY_KG } from '../../utils/routing';
import type { VehicleType } from '../../types/models';

const VEHICLE_LABELS: Record<string, string> = {
  motorcycle: 'Motor', car: 'Mobil', pickup: 'Pickup',
  box_truck: 'Box Truck', truck: 'Truck', cooler_truck: 'Cooler Truck',
};

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');

interface OrderCard {
  id: string;
  commodity: string;
  quantity_kg: number;
  pickup_address: string;
  destination_address: string;
  distance_km: number;
  eta_minutes: number;
  fee: number;
  vehicle_type: string;
  freshness_pickup: number;
  freshness_arrival: number;
  shipment_id?: string;
  buyer_province?: string;
  is_local: boolean;
}

interface DriverVehicleInfo {
  type: string;
  capacity_kg: number;
  has_cooler: boolean;
  license_plate: string;
}

function formatAddress(addr: unknown): string {
  if (!addr) return '-';
  if (typeof addr === 'string') return addr;
  const a = addr as Record<string, string>;
  return [a.street, a.city, a.province].filter(Boolean).join(', ');
}

type FilterTab = 'lokal' | 'semua' | 'nearby' | 'high_pay';

export default function AvailableOrders() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState<OrderCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>('lokal');
  const [vehicle, setVehicle] = useState<DriverVehicleInfo | null>(null);
  const [driverProvince, setDriverProvince] = useState<string | undefined>(undefined);

  // Load driver vehicle & profile first
  useEffect(() => {
    if (!user?.id) return;
    // Get driver province from user profile
    const profileProv = (user as unknown as { location_province?: string }).location_province;
    setDriverProvince(profileProv);

    fetchDriverVehicle(user.id).then((v) => {
      if (v) setVehicle(v);
    });
  }, [user?.id]);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAvailableOrders(
        vehicle?.capacity_kg,
        driverProvince
      );

      const mapped: OrderCard[] = (data as unknown[]).map((raw) => {
        const o = raw as Record<string, unknown>;
        const items = (o.order_items as unknown[]) ?? [];
        const firstItem = (items[0] as Record<string, unknown> | undefined);
        const product = firstItem?.products as Record<string, unknown> | undefined;
        const shipments = (o.shipments as unknown[]) ?? [];
        const shipment = (shipments[0] as Record<string, unknown> | undefined);
        const qty = items.reduce((s: number, i) => s + ((i as Record<string, unknown>).quantity_kg as number ?? 0), 0);
        const distKm = (shipment?.road_distance_km as number) ?? 0;
        const vt = (o.vehicle_type as VehicleType) ?? 'pickup';
        const buyer = o.profiles as Record<string, unknown> | null;
        const buyerProv = buyer?.location_province as string | undefined;
        const isLocal = !!driverProvince && buyerProv === driverProvince;

        return {
          id: o.id as string,
          commodity: (product?.name as string) ?? 'Komoditas',
          quantity_kg: qty,
          pickup_address: (product?.location as string) ?? 'Lokasi petani',
          destination_address: formatAddress(o.shipping_address),
          distance_km: distKm,
          eta_minutes: Math.round((distKm / 45) * 60),
          fee: estimateDeliveryFee(distKm, vt),
          vehicle_type: vt,
          freshness_pickup: 95,
          freshness_arrival: Math.max(70, 95 - distKm * 0.5),
          shipment_id: shipment?.id as string | undefined,
          buyer_province: buyerProv,
          is_local: isLocal,
        };
      });
      setOrders(mapped);
    } catch {
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [vehicle?.capacity_kg, driverProvince]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleAccept = async (orderId: string) => {
    if (!user?.id || accepting) return;
    setAccepting(orderId);
    try {
      const { acceptOrder } = await import('../../services/supabase/driver');
      await acceptOrder(orderId, user.id);
      navigate(ROUTES.DRIVER_ACTIVE);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('0 rows')) {
        alert('Order ini sudah diambil driver lain.');
        loadOrders();
      }
    } finally {
      setAccepting(null);
    }
  };

  const getRiskStyle = (score: number) => {
    if (score >= 85) return { color: '#059669', label: 'Aman' };
    if (score >= 70) return { color: '#f59e0b', label: 'Perhatikan' };
    return { color: '#dc2626', label: 'Risiko' };
  };

  const filtered = orders.filter((o) => {
    if (filter === 'lokal') return o.is_local;
    if (filter === 'nearby') return o.distance_km <= 15;
    if (filter === 'high_pay') return o.fee >= 100000;
    return true;
  });

  const localCount = orders.filter((o) => o.is_local).length;
  const maxCap = vehicle ? vehicle.capacity_kg : VEHICLE_CAPACITY_KG['pickup'];

  return (
    <div className="page-content">
      <Topbar title="Order Tersedia" breadcrumb="Driver · Order" />

      {/* Vehicle capacity info */}
      {vehicle && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(5,150,105,0.08), rgba(59,130,246,0.08))',
          border: '1px solid rgba(5,150,105,0.2)',
          borderRadius: 12, padding: '10px 14px', marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 10, fontSize: 13,
        }}>
          <span style={{ fontSize: 20 }}>🚗</span>
          <div>
            <span style={{ fontWeight: 700, color: 'var(--text)' }}>
              {VEHICLE_LABELS[vehicle.type] ?? vehicle.type}
            </span>
            <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
              {vehicle.license_plate}
            </span>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Kapasitas max</div>
            <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
              {maxCap.toLocaleString('id-ID')} kg
            </div>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', overflowX: 'auto' }}>
        {([
          { key: 'lokal', label: `📍 Lokal${localCount > 0 ? ` (${localCount})` : ''}` },
          { key: 'semua', label: '🌐 Semua' },
          { key: 'nearby', label: '≤ 15 km' },
          { key: 'high_pay', label: '≥ Rp 100rb' },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              whiteSpace: 'nowrap', flexShrink: 0,
              border: filter === f.key ? 'none' : '1px solid var(--border)',
              background: filter === f.key ? 'var(--primary)' : 'var(--bg-card)',
              color: filter === f.key ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            {f.label}
          </button>
        ))}
        <button
          onClick={loadOrders}
          style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 14, flexShrink: 0 }}
          title="Refresh"
        >
          <i className="fas fa-sync-alt" />
        </button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{filtered.length} order</span>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, marginBottom: 12 }} />
          <div>Memuat order tersedia...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <i className="fas fa-inbox" style={{ fontSize: 40, color: '#cbd5e1', marginBottom: 12 }} />
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            {filter === 'lokal' ? 'Belum ada order di wilayahmu' : 'Belum ada order tersedia'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
            {filter === 'lokal'
              ? 'Coba lihat semua order termasuk luar daerah.'
              : 'Order akan muncul saat buyer melakukan pemesanan.'}
          </div>
          {filter === 'lokal' && (
            <button
              onClick={() => setFilter('semua')}
              style={{
                background: 'var(--primary)', color: '#fff', border: 'none',
                borderRadius: 8, padding: '8px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >
              Lihat Semua Order
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((order) => {
            const risk = getRiskStyle(order.freshness_arrival);
            const isAccepting = accepting === order.id;
            const orderWeight = order.quantity_kg;
            const weightPct = Math.min(100, (orderWeight / maxCap) * 100);
            const weightColor = weightPct > 80 ? '#dc2626' : weightPct > 50 ? '#f59e0b' : '#059669';

            return (
              <div key={order.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{
                  padding: '10px 16px', borderBottom: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', background: 'rgba(5,150,105,0.1)', padding: '2px 8px', borderRadius: 4 }}>
                    #{order.id.slice(0, 8).toUpperCase()}
                  </span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {order.is_local && (
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#059669', background: 'rgba(5,150,105,0.1)', padding: '2px 8px', borderRadius: 20 }}>
                        📍 Lokal
                      </span>
                    )}
                    <span style={{ fontSize: 11, color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: 4 }}>
                      {VEHICLE_LABELS[order.vehicle_type] ?? order.vehicle_type}
                    </span>
                  </div>
                </div>

                <div style={{ padding: '12px 16px' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>
                    {order.commodity}
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginLeft: 8 }}>
                      {order.quantity_kg.toLocaleString('id-ID')} kg
                    </span>
                  </div>

                  {/* Weight capacity bar */}
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      <span>Muatan</span>
                      <span style={{ color: weightColor, fontWeight: 600 }}>
                        {orderWeight.toLocaleString('id-ID')} / {maxCap.toLocaleString('id-ID')} kg ({Math.round(weightPct)}%)
                      </span>
                    </div>
                    <div style={{ height: 4, background: '#f1f5f9', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${weightPct}%`, background: weightColor, borderRadius: 2, transition: 'width 0.3s' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <i className="fas fa-map-marker-alt" style={{ color: '#059669', width: 14 }} />
                      {order.pickup_address}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <i className="fas fa-flag-checkered" style={{ color: '#dc2626', width: 14 }} />
                      {order.destination_address}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, padding: '8px 12px', background: '#f8fafc', borderRadius: 8, fontSize: 12, marginBottom: 12 }}>
                    <span><i className="fas fa-route" style={{ marginRight: 4, color: 'var(--text-muted)' }} />{order.distance_km > 0 ? `${order.distance_km} km` : '-'}</span>
                    <span><i className="fas fa-clock" style={{ marginRight: 4, color: 'var(--text-muted)' }} />{order.eta_minutes > 0 ? `±${order.eta_minutes} mnt` : '-'}</span>
                    <span style={{ marginLeft: 'auto', color: risk.color, fontWeight: 600 }}>
                      {order.freshness_pickup}% → {Math.round(order.freshness_arrival)}% · {risk.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
                      {formatPrice(order.fee)}
                    </div>
                    <button
                      onClick={() => handleAccept(order.id)}
                      disabled={!!accepting}
                      style={{
                        background: 'var(--primary)', color: '#fff', border: 'none',
                        borderRadius: 8, padding: '9px 20px', fontSize: 14,
                        fontWeight: 600, cursor: accepting ? 'not-allowed' : 'pointer',
                        opacity: accepting && !isAccepting ? 0.5 : 1,
                      }}
                    >
                      {isAccepting ? 'Mengambil...' : 'Ambil Order'}
                    </button>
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
