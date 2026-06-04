import { useState } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import type { VehicleType } from '../../types/models';

interface VehicleEntry {
  id: string;
  type: VehicleType;
  license_plate: string;
  capacity_kg: number;
  has_cooler: boolean;
  is_active: boolean;
  documents_verified: boolean;
}

const VEHICLE_ICONS: Record<VehicleType, string> = {
  motorcycle: '🛵',
  car: '🚗',
  pickup: '🚚',
  box_truck: '📦',
  truck: '🚛',
  cooler_truck: '🧊',
};

const VEHICLE_LABELS: Record<VehicleType, string> = {
  motorcycle: 'Motor', car: 'Mobil', pickup: 'Pickup',
  box_truck: 'Box Truck', truck: 'Truck', cooler_truck: 'Cooler Truck',
};

const VEHICLE_CAPACITIES: Record<VehicleType, number> = {
  motorcycle: 30, car: 100, pickup: 800,
  box_truck: 2000, truck: 8000, cooler_truck: 5000,
};

const MOCK_VEHICLES: VehicleEntry[] = [
  {
    id: 'v1', type: 'pickup', license_plate: 'AB 1234 CD',
    capacity_kg: 800, has_cooler: false, is_active: true, documents_verified: true,
  },
];

export default function KendaraanPage() {
  const [vehicles, setVehicles] = useState<VehicleEntry[]>(MOCK_VEHICLES);
  const [showAdd, setShowAdd] = useState(false);
  const [newType, setNewType] = useState<VehicleType>('pickup');
  const [newPlate, setNewPlate] = useState('');

  const handleAdd = () => {
    if (!newPlate.trim()) return;
    const entry: VehicleEntry = {
      id: `v${Date.now()}`,
      type: newType,
      license_plate: newPlate.toUpperCase(),
      capacity_kg: VEHICLE_CAPACITIES[newType],
      has_cooler: newType === 'cooler_truck',
      is_active: true,
      documents_verified: false,
    };
    setVehicles([...vehicles, entry]);
    setShowAdd(false);
    setNewPlate('');
  };

  return (
    <div className="page-content">
      <Topbar title="Kendaraan" breadcrumb="Driver · Kendaraan" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {vehicles.map((v) => (
          <div key={v.id} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, background: '#f1f5f9',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                }}>
                  {VEHICLE_ICONS[v.type]}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                    {VEHICLE_LABELS[v.type]}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {v.license_plate}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                <span style={{
                  fontSize: 11, padding: '2px 8px', borderRadius: 4,
                  background: v.is_active ? 'rgba(5,150,105,0.1)' : 'rgba(100,116,139,0.1)',
                  color: v.is_active ? '#059669' : '#64748b',
                  fontWeight: 600,
                }}>
                  {v.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
                <span style={{
                  fontSize: 11, padding: '2px 8px', borderRadius: 4,
                  background: v.documents_verified ? 'rgba(59,130,246,0.1)' : 'rgba(245,158,11,0.1)',
                  color: v.documents_verified ? '#3b82f6' : '#f59e0b',
                }}>
                  {v.documents_verified ? '✓ Terverifikasi' : 'Menunggu Verifikasi'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
              <span><i className="fas fa-weight-hanging" style={{ marginRight: 4 }} />Maks {v.capacity_kg.toLocaleString('id-ID')} kg</span>
              {v.has_cooler && (
                <span style={{ color: '#3b82f6' }}>
                  <i className="fas fa-snowflake" style={{ marginRight: 4 }} />Cooler
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowAdd(true)}
        style={{
          width: '100%', background: 'none', border: '2px dashed var(--primary)',
          color: 'var(--primary)', borderRadius: 12, padding: '14px',
          fontSize: 14, fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}
      >
        <i className="fas fa-plus" />
        Tambah Kendaraan
      </button>

      {/* Add vehicle modal */}
      {showAdd && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'flex-end', zIndex: 1000,
        }}>
          <div style={{ background: '#fff', width: '100%', borderRadius: '20px 20px 0 0', padding: 24 }}>
            <h3 style={{ margin: '0 0 20px' }}>Tambah Kendaraan</h3>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Jenis Kendaraan
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as VehicleType)}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 8,
                  border: '1px solid var(--border)', fontSize: 14, outline: 'none',
                }}
              >
                {(Object.keys(VEHICLE_LABELS) as VehicleType[]).map((t) => (
                  <option key={t} value={t}>
                    {VEHICLE_ICONS[t]} {VEHICLE_LABELS[t]} (maks {VEHICLE_CAPACITIES[t]} kg)
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Nomor Polisi
              </label>
              <input
                value={newPlate}
                onChange={(e) => setNewPlate(e.target.value)}
                placeholder="Contoh: AB 1234 CD"
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 8,
                  border: '1px solid var(--border)', fontSize: 14, outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)', background: '#f8fafc', padding: '10px 12px', borderRadius: 8, marginBottom: 20 }}>
              <i className="fas fa-info-circle" style={{ marginRight: 6, color: '#3b82f6' }} />
              Upload dokumen (STNK, SIM) akan diminta setelah mendaftar untuk verifikasi admin.
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowAdd(false)}
                style={{
                  flex: 1, padding: '12px', borderRadius: 10,
                  border: '1px solid var(--border)', background: '#fff', cursor: 'pointer',
                  fontSize: 14, fontWeight: 600,
                }}
              >
                Batal
              </button>
              <button
                onClick={handleAdd}
                style={{
                  flex: 2, padding: '12px', borderRadius: 10, border: 'none',
                  background: 'var(--primary)', color: '#fff', cursor: 'pointer',
                  fontSize: 14, fontWeight: 700,
                }}
              >
                Tambah
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
