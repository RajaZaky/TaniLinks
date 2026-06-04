import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { DriverMap } from '../../components/map/DriverMap';
import { getOrderDetail } from '../../services/supabase/buyer';
import { fetchLatestDriverLocation } from '../../services/supabase/driver';
import { getMultiWaypointRoute } from '../../utils/routing';
import type { MultiRouteResult, LatLng } from '../../utils/routing';

const VEHICLE_LABELS: Record<string, string> = {
  motorcycle: '🏍️ Motor', car: '🚗 Mobil', pickup: '🛻 Pickup',
  box_truck: '📦 Box Truck', truck: '🚛 Truck', cooler_truck: '❄️ Cooler Truck',
};

const STATUS_LABEL: Record<string, string> = {
  diproses: 'Diproses', confirmed: 'Dikonfirmasi', assigned: 'Driver Ditugaskan',
  dikirim: 'Dalam Perjalanan', picked_up: 'Diambil Driver',
  selesai: 'Selesai', delivered: 'Terkirim',
  dibatalkan: 'Dibatalkan', cancelled: 'Dibatalkan',
  waiting_driver: 'Mencari Driver',
};

const STATUS_COLOR: Record<string, string> = {
  diproses: '#f59e0b', confirmed: '#f59e0b', assigned: '#3b82f6',
  dikirim: '#3b82f6', picked_up: '#3b82f6',
  selesai: '#059669', delivered: '#059669',
  dibatalkan: '#dc2626', cancelled: '#dc2626',
  waiting_driver: '#8b5cf6',
};

function freshnessColor(score: number): string {
  if (score >= 85) return '#059669';
  if (score >= 70) return '#f59e0b';
  return '#dc2626';
}

function freshnessLabel(score: number): string {
  if (score >= 85) return 'Sangat Segar';
  if (score >= 70) return 'Cukup Segar';
  return 'Perlu Diperhatikan';
}

interface MilestoneItem {
  icon: string;
  title: string;
  subtitle: string;
  time?: string;
  done: boolean;
  active: boolean;
  freshness?: number;
  freshnessLabel?: string;
}

function formatTime(iso?: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function buildMilestones(
  orderStatus: string,
  shipmentStatus: string | undefined,
  createdAt: string,
  pickupAt: string | null | undefined,
  deliveredAt: string | null | undefined,
  farmerName: string,
  driverName: string,
  vehicleLabel: string,
  freshnessAtPickup: number,
  predictedFreshness: number,
): MilestoneItem[] {
  const isAssigned = ['assigned', 'picked_up', 'dikirim', 'selesai', 'delivered'].includes(shipmentStatus ?? '');
  const isPicked = ['picked_up', 'dikirim', 'selesai', 'delivered'].includes(shipmentStatus ?? '');
  const isDelivered = ['selesai', 'delivered'].includes(shipmentStatus ?? orderStatus);

  return [
    {
      icon: '🛒',
      title: 'Order Dikonfirmasi',
      subtitle: 'Pesananmu sudah diterima dan dikonfirmasi',
      time: formatTime(createdAt) ?? undefined,
      done: true,
      active: !isAssigned,
      freshness: freshnessAtPickup,
      freshnessLabel: `Produk segar ${freshnessAtPickup}%`,
    },
    {
      icon: '🚗',
      title: 'Driver Ditugaskan',
      subtitle: isAssigned ? `${driverName} · ${vehicleLabel}` : 'Menunggu driver tersedia',
      time: isAssigned ? formatTime(createdAt) ?? undefined : undefined,
      done: isAssigned,
      active: isAssigned && !isPicked,
      freshness: isAssigned ? Math.round(freshnessAtPickup - 2) : undefined,
      freshnessLabel: isAssigned ? `Estimasi segar ${Math.round(freshnessAtPickup - 2)}%` : undefined,
    },
    {
      icon: '📦',
      title: 'Barang Diambil dari Petani',
      subtitle: isPicked ? `${farmerName} — barang dalam perjalanan` : `Menuju lokasi ${farmerName}`,
      time: formatTime(pickupAt) ?? undefined,
      done: isPicked,
      active: isPicked && !isDelivered,
      freshness: isPicked ? freshnessAtPickup : undefined,
      freshnessLabel: isPicked ? `Segar ${freshnessAtPickup}% saat pickup` : undefined,
    },
    {
      icon: '🚚',
      title: 'Dalam Perjalanan',
      subtitle: isDelivered
        ? 'Pengiriman selesai'
        : isPicked
        ? `Estimasi tiba · Prediksi segar ${predictedFreshness}%`
        : 'Belum dimulai',
      done: isDelivered,
      active: isPicked && !isDelivered,
      freshness: isPicked ? predictedFreshness : undefined,
      freshnessLabel: isPicked ? `Prediksi tiba ${predictedFreshness}%` : undefined,
    },
    {
      icon: '✅',
      title: 'Terkirim',
      subtitle: isDelivered ? 'Pesananmu sudah diterima!' : 'Menunggu konfirmasi pengiriman',
      time: formatTime(deliveredAt) ?? undefined,
      done: isDelivered,
      active: false,
      freshness: isDelivered ? Math.max(65, predictedFreshness - 3) : undefined,
      freshnessLabel: isDelivered ? `Kondisi tiba ${Math.max(65, predictedFreshness - 3)}%` : undefined,
    },
  ];
}

export default function OrderDetailBuyer() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [detail, setDetail] = useState<Awaited<ReturnType<typeof getOrderDetail>> | null>(null);
  const [driverPos, setDriverPos] = useState<LatLng | null>(null);
  const [multiRoute, setMultiRoute] = useState<MultiRouteResult | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadDetail = useCallback(async () => {
    if (!orderId) return;
    try {
      const data = await getOrderDetail(orderId);
      setDetail(data);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Poll driver location every 10s if order is in transit
  useEffect(() => {
    if (!detail?.shipmentId) return;
    const shipStatus = (detail.shipment as Record<string, unknown> | undefined)?.status as string | undefined;
    const isInTransit = ['assigned', 'picked_up'].includes(shipStatus ?? '');
    if (!isInTransit) return;

    const poll = async () => {
      const loc = await fetchLatestDriverLocation(detail.shipmentId!);
      if (loc) setDriverPos({ lat: loc.lat, lng: loc.lng });
    };
    poll();
    pollingRef.current = setInterval(poll, 10000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [detail?.shipmentId, detail?.shipment]);

  // Build multi-waypoint route once we have positions
  useEffect(() => {
    if (!detail) return;
    const order = detail.order as Record<string, unknown> | null;
    const shipment = detail.shipment as Record<string, unknown> | undefined;

    const items = (order?.order_items as unknown[]) ?? [];
    const firstItem = (items[0] as Record<string, unknown> | undefined);
    const product = firstItem?.products as Record<string, unknown> | undefined;

    const pickupLat = (product?.pickup_lat as number) ?? (shipment?.origin_lat as number) ?? null;
    const pickupLng = (product?.pickup_lng as number) ?? (shipment?.origin_lng as number) ?? null;
    const destLat = (shipment?.destination_lat as number) ?? null;
    const destLng = (shipment?.destination_lng as number) ?? null;

    if (!pickupLat || !pickupLng || !destLat || !destLng) return;

    const pickup: LatLng = { lat: pickupLat, lng: pickupLng };
    const destination: LatLng = { lat: destLat, lng: destLng };
    const waypoints: LatLng[] = driverPos
      ? [driverPos, pickup, destination]
      : [pickup, destination];

    getMultiWaypointRoute(waypoints).then((r) => { if (r) setMultiRoute(r); });
  }, [detail, driverPos]);

  if (isLoading) {
    return (
      <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, marginBottom: 12 }} />
          <div>Memuat detail pesanan...</div>
        </div>
      </div>
    );
  }

  if (!detail?.order) {
    return (
      <div className="page-content">
        <Topbar title="Detail Pesanan" breadcrumb="Pesanan" />
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-box-open" style={{ fontSize: 48, marginBottom: 16, color: '#cbd5e1' }} />
          <div>Pesanan tidak ditemukan.</div>
          <button onClick={() => navigate(-1)} style={{ marginTop: 16, background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, cursor: 'pointer' }}>
            Kembali
          </button>
        </div>
      </div>
    );
  }

  const order = detail.order as Record<string, unknown>;
  const shipment = detail.shipment as Record<string, unknown> | undefined;
  const shipStatus = (shipment?.status as string) ?? (order.status as string);
  const statusLabel = STATUS_LABEL[shipStatus] ?? shipStatus;
  const statusColor = STATUS_COLOR[shipStatus] ?? '#64748b';

  const items = (order.order_items as unknown[]) ?? [];
  const firstItem = items[0] as Record<string, unknown> | undefined;
  const product = firstItem?.products as Record<string, unknown> | undefined;
  const farmerProfile = firstItem?.['profiles!seller_id'] as Record<string, unknown> | null;

  const farmerName = (farmerProfile?.full_name as string) ?? 'Petani';
  const farmerProvince = (farmerProfile?.location_province as string) ?? '';
  const driverName = (detail.driverProfile?.full_name as string) ?? '-';
  const vehicleLabel = detail.driverVehicle
    ? VEHICLE_LABELS[detail.driverVehicle.type as string] ?? (detail.driverVehicle.type as string)
    : '-';
  const driverRating = detail.driverRating ?? 0;

  const freshnessAtPickup = (detail.freshnessRecord?.score_at_pickup as number) ?? (product?.freshness_score as number) ?? 92;
  const roadDistKm = (shipment?.road_distance_km as number) ?? 0;
  const predictedFreshness = (detail.freshnessRecord?.predicted_score_on_arrival as number)
    ?? Math.max(70, Math.round(freshnessAtPickup - roadDistKm * 0.3));

  const pickupLat = (product?.pickup_lat as number) ?? (shipment?.origin_lat as number) ?? null;
  const pickupLng = (product?.pickup_lng as number) ?? (shipment?.origin_lng as number) ?? null;
  const destLat = (shipment?.destination_lat as number) ?? null;
  const destLng = (shipment?.destination_lng as number) ?? null;

  const pickupPos: LatLng | null = pickupLat && pickupLng ? { lat: pickupLat, lng: pickupLng } : null;
  const destPos: LatLng | null = destLat && destLng ? { lat: destLat, lng: destLng } : null;

  const milestones = buildMilestones(
    order.status as string,
    shipStatus,
    order.created_at as string,
    shipment?.pickup_at as string | undefined,
    shipment?.delivered_at as string | undefined,
    farmerName,
    driverName,
    vehicleLabel,
    Math.round(freshnessAtPickup),
    Math.round(predictedFreshness),
  );

  const isInTransit = ['assigned', 'picked_up', 'dikirim'].includes(shipStatus);

  return (
    <div className="page-content" style={{ paddingBottom: 24 }}>
      <Topbar title="Detail Pesanan" breadcrumb="Pesanan" />

      {/* Order header */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Nomor Pesanan</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            #{(order.id as string).slice(0, 8).toUpperCase()}
          </div>
        </div>
        <span style={{
          fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20,
          background: statusColor + '20', color: statusColor,
        }}>
          {statusLabel}
        </span>
      </div>

      {/* Freshness prediction bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>
          🌿 Prediksi Kesegaran Produk
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: freshnessColor(freshnessAtPickup) }}>{Math.round(freshnessAtPickup)}%</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Saat Pickup</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ position: 'relative', height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                position: 'absolute', left: 0, top: 0, height: '100%',
                width: `${Math.round(freshnessAtPickup)}%`,
                background: `linear-gradient(90deg, ${freshnessColor(freshnessAtPickup)}, ${freshnessColor(Math.round(predictedFreshness))})`,
                borderRadius: 4,
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
              <span>Pickup</span>
              <span>→</span>
              <span>Estimasi Tiba</span>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: freshnessColor(Math.round(predictedFreshness)) }}>{Math.round(predictedFreshness)}%</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Prediksi Tiba</div>
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: freshnessColor(Math.round(predictedFreshness)), fontWeight: 600, textAlign: 'center' }}>
          {freshnessLabel(Math.round(predictedFreshness))}
        </div>
      </div>

      {/* Live map — only shown when in transit */}
      {(isInTransit || pickupPos || destPos) && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="fas fa-map-marked-alt" style={{ color: 'var(--primary)' }} />
            Live Tracking
            {isInTransit && (
              <span style={{ fontSize: 10, color: '#3b82f6', background: 'rgba(59,130,246,0.1)', padding: '2px 8px', borderRadius: 20, marginLeft: 4 }}>
                🔵 LIVE · refresh 10s
              </span>
            )}
          </div>
          <div style={{ height: 240, borderRadius: 16, overflow: 'hidden' }}>
            <DriverMap
              driverPosition={driverPos}
              pickupPosition={pickupPos}
              destinationPosition={destPos}
              routeGeometry={multiRoute?.combined_geometry ?? null}
              status={['picked_up', 'dikirim'].includes(shipStatus) ? 'picked_up' : 'assigned'}
              farmerName={farmerName}
              buyerName="Lokasi Saya"
              style={{ height: '100%' }}
            />
          </div>
          {multiRoute && (
            <div style={{
              display: 'flex', gap: 16, padding: '8px 14px',
              background: '#f0fdf4', borderRadius: '0 0 12px 12px',
              fontSize: 12, color: '#065f46',
            }}>
              <span><i className="fas fa-route" style={{ marginRight: 4 }} />{multiRoute.total_distance_km} km</span>
              <span><i className="fas fa-clock" style={{ marginRight: 4 }} />±{multiRoute.total_duration_minutes} mnt</span>
            </div>
          )}
        </div>
      )}

      {/* Driver & Petani info cards */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
        {/* Petani card */}
        <div className="card" style={{ flex: 1, padding: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>🌱 PETANI</div>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>{farmerName}</div>
          {farmerProvince && (
            <div style={{ fontSize: 11, color: '#059669', marginTop: 2 }}>📍 {farmerProvince}</div>
          )}
        </div>

        {/* Driver card */}
        <div className="card" style={{ flex: 1, padding: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>🚚 DRIVER</div>
          {detail.driverProfile ? (
            <>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>{driverName}</div>
              {driverRating > 0 && (
                <div style={{ fontSize: 11, color: '#f59e0b', marginTop: 2 }}>
                  {'⭐'.repeat(Math.round(driverRating))} {driverRating.toFixed(1)}
                </div>
              )}
              {detail.driverVehicle && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {vehicleLabel} · {(detail.driverVehicle.license_plate as string)}
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {['waiting_driver', 'confirmed', 'diproses'].includes(shipStatus)
                ? 'Sedang mencari driver...'
                : 'Driver belum ditugaskan'}
            </div>
          )}
        </div>
      </div>

      {/* Shopee-style Milestone timeline */}
      <div className="card" style={{ padding: '16px', marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 16 }}>
          📋 Status Pengiriman
        </div>
        <div style={{ position: 'relative' }}>
          {/* Vertical line */}
          <div style={{
            position: 'absolute', left: 17, top: 8, bottom: 8,
            width: 2, background: 'var(--border)',
          }} />

          {milestones.map((ms, i) => (
            <div key={i} style={{
              display: 'flex', gap: 14, marginBottom: i < milestones.length - 1 ? 20 : 0,
              opacity: ms.done ? 1 : 0.45,
            }}>
              {/* Icon circle */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: ms.done ? 'var(--primary)' : ms.active ? '#e0fdf4' : '#f1f5f9',
                border: ms.active ? '2px solid var(--primary)' : ms.done ? 'none' : '2px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, zIndex: 1,
                boxShadow: ms.active ? '0 0 0 4px rgba(5,150,105,0.15)' : 'none',
              }}>
                {ms.done ? '✅' : ms.icon}
              </div>

              {/* Content */}
              <div style={{ flex: 1, paddingTop: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: ms.active ? 'var(--primary)' : 'var(--text)', marginBottom: 2 }}>
                  {ms.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: ms.freshness ? 6 : 0 }}>
                  {ms.subtitle}
                </div>
                {ms.time && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>🕐 {ms.time}</div>
                )}

                {/* Freshness badge at milestone */}
                {ms.freshness !== undefined && ms.done && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6,
                    background: freshnessColor(ms.freshness) + '15',
                    border: `1px solid ${freshnessColor(ms.freshness)}30`,
                    borderRadius: 8, padding: '4px 10px',
                  }}>
                    <span style={{ fontSize: 11, color: freshnessColor(ms.freshness), fontWeight: 700 }}>
                      🌿 {ms.freshness}% {ms.freshnessLabel ? `· ${ms.freshnessLabel}` : ''}
                    </span>
                  </div>
                )}
                {ms.freshness !== undefined && ms.active && !ms.done && (
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6,
                    background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)',
                    borderRadius: 8, padding: '4px 10px',
                  }}>
                    <span style={{ fontSize: 11, color: '#3b82f6', fontWeight: 700 }}>
                      🔮 Prediksi {ms.freshness}% saat tiba
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order items */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>🧾 Detail Produk</div>
        {items.map((item, i) => {
          const it = item as Record<string, unknown>;
          const prod = it.products as Record<string, unknown> | undefined;
          return (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingBottom: i < items.length - 1 ? 10 : 0,
              borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none',
              marginBottom: i < items.length - 1 ? 10 : 0,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                  {prod?.icon as string ?? '📦'} {it.product_name as string}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {(it.quantity_kg as number).toLocaleString('id-ID')} kg × Rp {(it.price_per_unit as number).toLocaleString('id-ID')}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>
                Rp {(it.subtotal as number).toLocaleString('id-ID')}
              </div>
            </div>
          );
        })}

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 10, paddingTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
            <span>Subtotal</span>
            <span>Rp {(order.subtotal as number).toLocaleString('id-ID')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            <span>Ongkir ({VEHICLE_LABELS[order.vehicle_type as string] ?? (order.vehicle_type as string)})</span>
            <span>Rp {(order.shipping_cost as number).toLocaleString('id-ID')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
            <span>Total</span>
            <span>Rp {(order.total as number).toLocaleString('id-ID')}</span>
          </div>
        </div>
      </div>

      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          width: '100%', background: 'none', border: '1px solid var(--border)',
          borderRadius: 12, padding: '12px', fontSize: 14,
          fontWeight: 600, cursor: 'pointer', color: 'var(--text-muted)',
        }}
      >
        ← Kembali ke Pesanan
      </button>
    </div>
  );
}
