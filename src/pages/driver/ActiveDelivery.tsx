import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { DriverMap } from '../../components/map/DriverMap';
import { useDriverGps } from '../../hooks/useDriverGps';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import {
  confirmPickup,
  confirmDelivery,
  fetchActiveShipment,
  fetchDriverCurrentLocation,
} from '../../services/supabase/driver';
import { getMultiWaypointRoute } from '../../utils/routing';
import type { MultiRouteResult, LatLng } from '../../utils/routing';

type DeliveryStatus = 'assigned' | 'picked_up' | 'delivered' | 'none';

interface ActiveOrder {
  id: string;
  shipment_id: string | null;
  commodity: string;
  commodity_id: number;
  quantity_kg: number;
  farmer_name: string;
  farmer_province: string;
  pickup_address: string;
  pickup: LatLng;
  buyer_name: string;
  destination_address: string;
  destination: LatLng;
  fee: number;
  has_cooler: boolean;
  vehicle_type: string;
}

const DEFAULT_ORDER: ActiveOrder = {
  id: '',
  shipment_id: null,
  commodity: '-',
  commodity_id: 1,
  quantity_kg: 0,
  farmer_name: 'Petani',
  farmer_province: '',
  pickup_address: '-',
  pickup: { lat: -7.7059, lng: 110.3628 },
  buyer_name: 'Buyer',
  destination_address: '-',
  destination: { lat: -7.8014, lng: 110.3695 },
  fee: 0,
  has_cooler: false,
  vehicle_type: 'pickup',
};

function formatAddress(addr: unknown): string {
  if (!addr) return '-';
  if (typeof addr === 'string') return addr;
  const a = addr as Record<string, string>;
  return [a.street, a.city, a.province].filter(Boolean).join(', ');
}

export default function ActiveDelivery() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [status, setStatus] = useState<DeliveryStatus>('none');
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [multiRoute, setMultiRoute] = useState<MultiRouteResult | null>(null);
  const [driverPosition, setDriverPosition] = useState<LatLng | null>(null);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);
  const [order, setOrder] = useState<ActiveOrder>(DEFAULT_ORDER);

  // Fetch active shipment from DB
  useEffect(() => {
    if (!user?.id) return;
    fetchActiveShipment(user.id)
      .then(async (data) => {
        if (data) {
          const rawOrder = data.orders as unknown as Record<string, unknown>;
          const items = (rawOrder?.order_items as unknown[]) ?? [];
          const firstItem = items[0] as Record<string, unknown> | undefined;
          const product = firstItem?.products as Record<string, unknown> | undefined;
          const farmerProfile = firstItem?.['profiles!seller_id'] as Record<string, string> | undefined;
          const totalQty = items.reduce((sum: number, it) => sum + ((it as Record<string, unknown>).quantity_kg as number ?? 0), 0);
          const buyerProfile = rawOrder?.['profiles!buyer_id'] as Record<string, string> | undefined;

          // Get pickup lat/lng: from products if available, else use origin from shipment
          const pickupLat = (product?.pickup_lat as number) ?? (data.origin_lat as number) ?? -7.7059;
          const pickupLng = (product?.pickup_lng as number) ?? (data.origin_lng as number) ?? 110.3628;
          const destLat = (data.destination_lat as number) ?? -7.8014;
          const destLng = (data.destination_lng as number) ?? 110.3695;

          const newOrder: ActiveOrder = {
            id: data.order_id ?? '',
            shipment_id: data.id,
            commodity: (product?.name as string) ?? 'Komoditas',
            commodity_id: (product?.commodity_id as number) ?? 1,
            quantity_kg: totalQty,
            farmer_name: farmerProfile?.full_name ?? 'Petani',
            farmer_province: farmerProfile?.location_province ?? '',
            pickup_address: (product?.location as string) ?? 'Lokasi Petani',
            pickup: { lat: pickupLat, lng: pickupLng },
            buyer_name: buyerProfile?.full_name ?? 'Buyer',
            destination_address: formatAddress(rawOrder?.shipping_address),
            destination: { lat: destLat, lng: destLng },
            fee: (rawOrder?.shipping_cost as number) ?? 0,
            has_cooler: rawOrder?.vehicle_type === 'cooler_truck',
            vehicle_type: (rawOrder?.vehicle_type as string) ?? 'pickup',
          };

          setStatus(data.status as DeliveryStatus);
          setOrder(newOrder);

          // Try to get driver's current GPS from DB first
          const dbPos = await fetchDriverCurrentLocation(user.id!);
          if (dbPos) setDriverPosition(dbPos);
        }
      })
      .catch((err) => console.error('Failed to load active shipment:', err))
      .finally(() => setIsLoading(false));
  }, [user?.id]);

  // Build 3-waypoint route: Driver → Petani → Buyer
  useEffect(() => {
    if (!driverPosition || !order.pickup || !order.destination) return;

    const waypoints: LatLng[] =
      status === 'assigned'
        ? [driverPosition, order.pickup, order.destination]
        : [driverPosition, order.destination]; // after pickup: direct to buyer

    getMultiWaypointRoute(waypoints).then((r) => {
      if (r) {
        setMultiRoute(r);
        setEtaMinutes(r.total_duration_minutes);
      }
    });
  }, [driverPosition, status, order.pickup, order.destination]);

  // GPS tracking — active when status is 'picked_up'
  const handlePosition = useCallback((lat: number, lng: number) => {
    setDriverPosition({ lat, lng });
  }, []);

  useDriverGps({
    driverId: user?.id ?? '',
    shipmentId: order.shipment_id,
    active: status === 'picked_up',
    onPosition: handlePosition,
  });

  const handlePickupConfirm = async () => {
    setIsLoading(true);
    try {
      if (order.shipment_id) {
        const distKm = multiRoute?.total_distance_km ?? 12;
        const durHours = (multiRoute?.total_duration_minutes ?? 35) / 60;
        await confirmPickup(
          order.shipment_id,
          order.id,
          order.commodity_id,
          {
            road_distance_km: distKm,
            vehicle_type: order.vehicle_type,
            has_cooler: order.has_cooler,
            predicted_score: Math.max(70, 91 - distKm * 0.3),
            risk_level: distKm > 30 ? 'high' : distKm > 15 ? 'medium' : 'low',
            estimated_duration_hours: durHours,
          }
        );
      }
      setStatus('picked_up');

      navigator.geolocation?.getCurrentPosition(
        (pos) => setDriverPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    } catch {
      setStatus('picked_up');
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  const handleDeliveryConfirm = async () => {
    setIsLoading(true);
    try {
      if (order.shipment_id && user?.id) {
        await confirmDelivery(order.shipment_id, order.id, user.id);
      }
      setStatus('delivered');
    } catch {
      setStatus('delivered');
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, marginBottom: 12 }} />
          <div>Memuat data pengiriman...</div>
        </div>
      </div>
    );
  }

  if (status === 'none') {
    return (
      <div className="page-content">
        <Topbar title="Pengiriman Aktif" breadcrumb="Driver · Active" />
        <div className="card" style={{ padding: 48, textAlign: 'center', marginTop: 20 }}>
          <i className="fas fa-truck" style={{ fontSize: 48, color: 'var(--text-muted)', marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
            Tidak Ada Pengiriman Aktif
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
            Ambil order dari halaman Order Tersedia untuk memulai pengiriman.
          </p>
          <button
            onClick={() => navigate(ROUTES.DRIVER_ORDERS)}
            style={{
              background: 'var(--primary)', color: '#fff', border: 'none',
              borderRadius: 10, padding: '12px 28px', fontSize: 14,
              fontWeight: 600, cursor: 'pointer',
            }}
          >
            Lihat Order Tersedia
          </button>
        </div>
      </div>
    );
  }

  if (status === 'delivered') {
    return (
      <div className="page-content">
        <Topbar title="Pengiriman Selesai" breadcrumb="Driver · Active" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 24px', textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', background: 'rgba(5,150,105,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20,
          }}>
            <i className="fas fa-check-circle" style={{ fontSize: 40, color: '#059669' }} />
          </div>
          <h2 style={{ margin: '0 0 8px', color: 'var(--text)' }}>Pengiriman Selesai!</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 8px' }}>Order #{order.id}</p>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#059669', marginBottom: 8 }}>
            + Rp {order.fee.toLocaleString('id-ID')}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 32 }}>
            Pendapatan akan masuk dalam 1×24 jam
          </p>
          <button
            onClick={() => navigate(ROUTES.DRIVER_DASHBOARD)}
            style={{
              background: 'var(--primary)', color: '#fff', border: 'none',
              borderRadius: 12, padding: '14px 40px', fontSize: 15,
              fontWeight: 600, cursor: 'pointer',
            }}
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  const statusColor = status === 'assigned' ? '#f59e0b' : '#3b82f6';
  const statusLabel = status === 'assigned' ? 'Menuju Petani' : 'Menuju Buyer';
  const statusIcon = status === 'assigned' ? 'fas fa-route' : 'fas fa-truck-moving';

  // Stage labels for route info
  const stageText = status === 'assigned'
    ? `Driver → 🌱 ${order.farmer_name} → 🏁 ${order.buyer_name}`
    : `🌱 ${order.farmer_name} ✔ → 🚚 Menuju ${order.buyer_name}`;

  return (
    <div className="page-content" style={{ paddingBottom: 100 }}>
      <Topbar title="Pengiriman Aktif" breadcrumb="Driver · Active" />

      {/* Status + ETA bar */}
      <div style={{
        background: statusColor, color: '#fff', borderRadius: 12,
        padding: '12px 20px', marginBottom: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <i className={statusIcon} style={{ fontSize: 18 }} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{statusLabel}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{stageText}</div>
          </div>
        </div>
        {etaMinutes !== null && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, opacity: 0.8 }}>ETA</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{etaMinutes} mnt</div>
          </div>
        )}
      </div>

      {/* 3-waypoint Map */}
      <div style={{ height: 260, marginBottom: 12, borderRadius: 16, overflow: 'hidden' }}>
        <DriverMap
          driverPosition={driverPosition}
          pickupPosition={order.pickup}
          destinationPosition={order.destination}
          routeGeometry={multiRoute?.combined_geometry ?? null}
          status={status === 'assigned' ? 'assigned' : 'picked_up'}
          farmerName={order.farmer_name}
          buyerName={order.buyer_name}
          style={{ height: '100%' }}
        />
      </div>

      {/* Route waypoint legend */}
      <div style={{
        display: 'flex', gap: 0, marginBottom: 12, borderRadius: 10, overflow: 'hidden',
        border: '1px solid var(--border)', fontSize: 12,
      }}>
        {[
          { icon: '🚚', label: 'Driver', color: '#3b82f6', active: true },
          { icon: '🌱', label: order.farmer_name, color: '#059669', active: status === 'assigned' },
          { icon: '🏁', label: order.buyer_name, color: '#dc2626', active: status === 'picked_up' },
        ].map((wp, i) => (
          <div key={i} style={{
            flex: 1, padding: '8px 10px', textAlign: 'center',
            background: wp.active ? `${wp.color}15` : 'var(--bg-card)',
            borderLeft: i > 0 ? '1px solid var(--border)' : 'none',
          }}>
            <div style={{ fontSize: 16 }}>{wp.icon}</div>
            <div style={{ fontWeight: 600, color: wp.active ? wp.color : 'var(--text-muted)', fontSize: 11 }}>
              {wp.label.length > 10 ? wp.label.slice(0, 10) + '…' : wp.label}
            </div>
          </div>
        ))}
      </div>

      {/* Route distance info */}
      {multiRoute && (
        <div style={{
          display: 'flex', gap: 12, padding: '8px 14px',
          background: '#f0fdf4', borderRadius: 8, marginBottom: 12,
          fontSize: 13, color: '#065f46',
        }}>
          <span><i className="fas fa-route" style={{ marginRight: 5 }} />{multiRoute.total_distance_km} km total</span>
          <span><i className="fas fa-clock" style={{ marginRight: 5 }} />{multiRoute.total_duration_minutes} mnt</span>
          {multiRoute.segments[0] && status === 'assigned' && (
            <span style={{ marginLeft: 'auto', fontSize: 11, opacity: 0.7 }}>
              Ke petani: {multiRoute.segments[0].distance_km} km
            </span>
          )}
        </div>
      )}

      {/* Order detail card */}
      <div className="card" style={{ padding: 0, marginBottom: 16, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Detail Pengiriman</div>
          <div style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
            🌿 {multiRoute ? `${Math.max(70, Math.round(91 - multiRoute.total_distance_km * 0.3))}% prediksi segar` : '95% segar'}
          </div>
        </div>
        <div style={{ padding: '12px 16px' }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, color: 'var(--text)' }}>
            {order.commodity} · {order.quantity_kg.toLocaleString('id-ID')} kg
          </div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>📦 PICKUP DARI PETANI</div>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{order.farmer_name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{order.pickup_address}</div>
              {order.farmer_province && (
                <div style={{ color: '#059669', fontSize: 11, marginTop: 2 }}>📍 {order.farmer_province}</div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>🏁 ANTAR KE BUYER</div>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{order.buyer_name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{order.destination_address}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Fee Pengiriman</span>
            <span style={{ fontWeight: 700, color: 'var(--text)' }}>
              Rp {order.fee.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* CTA — fixed bottom */}
      <div style={{ position: 'fixed', bottom: 72, left: 0, right: 0, padding: '0 16px', zIndex: 50 }}>
        {status === 'assigned' && (
          <button
            onClick={() => setShowConfirm(true)}
            style={{
              width: '100%', background: '#059669', color: '#fff',
              border: 'none', borderRadius: 14, padding: '16px',
              fontSize: 16, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              boxShadow: '0 4px 16px rgba(5,150,105,0.4)',
            }}
          >
            <i className="fas fa-check-circle" />
            Konfirmasi Pickup dari Petani
          </button>
        )}
        {status === 'picked_up' && (
          <button
            onClick={() => setShowConfirm(true)}
            style={{
              width: '100%', background: '#3b82f6', color: '#fff',
              border: 'none', borderRadius: 14, padding: '16px',
              fontSize: 16, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              boxShadow: '0 4px 16px rgba(59,130,246,0.4)',
            }}
          >
            <i className="fas fa-flag-checkered" />
            Konfirmasi Terkirim ke Buyer
          </button>
        )}
      </div>

      {/* Confirm bottom sheet */}
      {showConfirm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'flex-end', zIndex: 200,
        }}>
          <div style={{
            background: '#fff', width: '100%', borderRadius: '20px 20px 0 0', padding: 24,
          }}>
            <h3 style={{ margin: '0 0 8px', textAlign: 'center', color: 'var(--text)' }}>
              {status === 'assigned' ? '📦 Konfirmasi Pickup?' : '🏁 Konfirmasi Terkirim?'}
            </h3>
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', margin: '0 0 20px', fontSize: 14 }}>
              {status === 'assigned'
                ? `Pastikan kamu sudah mengambil ${order.commodity} dari ${order.farmer_name}`
                : `Pastikan ${order.buyer_name} sudah menerima barang`}
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowConfirm(false)}
                style={{
                  flex: 1, padding: '12px', borderRadius: 10,
                  border: '1px solid var(--border)', background: '#fff',
                  cursor: 'pointer', fontSize: 14, fontWeight: 600,
                }}
              >
                Batal
              </button>
              <button
                onClick={status === 'assigned' ? handlePickupConfirm : handleDeliveryConfirm}
                disabled={isLoading}
                style={{
                  flex: 2, padding: '12px', borderRadius: 10, border: 'none',
                  background: status === 'assigned' ? '#059669' : '#3b82f6',
                  color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700,
                }}
              >
                {isLoading ? 'Memproses...' : status === 'assigned' ? 'Ya, Sudah Pickup' : 'Ya, Sudah Terkirim'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
