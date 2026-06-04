import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useCartStore } from '../../stores/cartStore';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import { createOrder } from '../../services/supabase/buyer';
import type { PaymentMethod, VehicleType } from '../../types/models';

type Step = 'address' | 'vehicle' | 'payment' | 'confirm';

const STEP_LABELS: Record<Step, string> = {
  address: 'Alamat Pengiriman',
  vehicle: 'Kendaraan',
  payment: 'Pembayaran',
  confirm: 'Konfirmasi',
};

const STEPS: Step[] = ['address', 'vehicle', 'payment', 'confirm'];

const VEHICLE_OPTIONS: { type: VehicleType; label: string; icon: string; maxKg: number; fee: number }[] = [
  { type: 'motorcycle', label: 'Motor', icon: '🛵', maxKg: 30, fee: 25000 },
  { type: 'car', label: 'Mobil', icon: '🚗', maxKg: 100, fee: 45000 },
  { type: 'pickup', label: 'Pickup', icon: '🚚', maxKg: 800, fee: 75000 },
  { type: 'box_truck', label: 'Box Truck', icon: '📦', maxKg: 2000, fee: 120000 },
  { type: 'truck', label: 'Truck', icon: '🚛', maxKg: 8000, fee: 200000 },
  { type: 'cooler_truck', label: 'Cooler Truck', icon: '🧊', maxKg: 5000, fee: 145000 },
];

const PAYMENT_OPTIONS: { method: PaymentMethod; label: string; icon: string }[] = [
  { method: 'bca', label: 'Transfer BCA', icon: 'fas fa-university' },
  { method: 'bri', label: 'Transfer BRI', icon: 'fas fa-university' },
  { method: 'cod', label: 'Bayar di Tempat (COD)', icon: 'fas fa-money-bill-wave' },
  { method: 'ewallet', label: 'E-Wallet (GoPay/OVO/DANA)', icon: 'fas fa-wallet' },
];

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');

export default function CheckoutBuyer() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { items, clearCart, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();
  const totalWeight = items.reduce((s, i) => s + i.quantity, 0);

  const [step, setStep] = useState<Step>('address');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Address form
  const [address, setAddress] = useState({
    name: user?.full_name ?? '',
    phone: '',
    street: '',
    city: '',
    province: user?.location_province ?? '',
    postal: '',
  });

  const [vehicleType, setVehicleType] = useState<VehicleType>('pickup');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');

  const selectedVehicle = VEHICLE_OPTIONS.find((v) => v.type === vehicleType)!;
  const total = subtotal + selectedVehicle.fee;

  // Redirect if cart empty
  if (items.length === 0) {
    navigate(ROUTES.BUYER_KERANJANG);
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      await createOrder({
        buyerId: user.id,
        cartItems: items,
        shippingAddress: address,
        paymentMethod,
        vehicleType,
        deliveryType: 'regular',
      });
      clearCart();
      navigate(ROUTES.BUYER_PESANAN);
    } catch (err: any) {
      setError(err?.message || 'Gagal membuat pesanan. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <div className="page-content" style={{ paddingBottom: 100 }}>
      <Topbar title="Checkout" breadcrumb={STEP_LABELS[step]} />

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{
            flex: 1, height: 4, borderRadius: 2,
            background: i <= stepIndex ? 'var(--primary)' : 'var(--border)',
            transition: 'background 0.3s',
          }} />
        ))}
      </div>

      {error && (
        <div style={{ background: '#fef2f2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* STEP: Address */}
      {step === 'address' && (
        <div>
          <div className="card" style={{ padding: '16px 18px', marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>
              <i className="fas fa-map-marker-alt" style={{ marginRight: 8, color: '#059669' }} />
              Alamat Pengiriman
            </div>
            {[
              { label: 'Nama Penerima', key: 'name', placeholder: 'Nama lengkap' },
              { label: 'No. HP', key: 'phone', placeholder: '08xx-xxxx-xxxx' },
              { label: 'Alamat Jalan', key: 'street', placeholder: 'Jalan, no. rumah, RT/RW' },
              { label: 'Kota/Kabupaten', key: 'city', placeholder: 'Nama kota' },
              { label: 'Provinsi', key: 'province', placeholder: 'Nama provinsi' },
              { label: 'Kode Pos', key: 'postal', placeholder: '5xxxx' },
            ].map((field) => (
              <div key={field.key} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{field.label}</label>
                <input
                  value={address[field.key as keyof typeof address]}
                  onChange={(e) => setAddress({ ...address, [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8,
                    border: '1px solid var(--border)', fontSize: 14, outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              if (!address.name || !address.phone || !address.street || !address.city || !address.province) {
                setError('Lengkapi semua field alamat.');
                return;
              }
              setError(null);
              setStep('vehicle');
            }}
            style={{ width: '100%', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
          >
            Pilih Kendaraan →
          </button>
        </div>
      )}

      {/* STEP: Vehicle */}
      {step === 'vehicle' && (
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
            Total berat: <strong>{totalWeight} kg</strong> — pilih kendaraan yang sesuai
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {VEHICLE_OPTIONS.map((v) => {
              const ok = totalWeight <= v.maxKg;
              const selected = vehicleType === v.type;
              return (
                <div
                  key={v.type}
                  onClick={() => ok && setVehicleType(v.type)}
                  style={{
                    padding: '14px 16px', borderRadius: 12,
                    border: `2px solid ${selected ? 'var(--primary)' : ok ? 'var(--border)' : '#e2e8f0'}`,
                    background: selected ? 'rgba(5,150,105,0.05)' : ok ? 'var(--bg-card)' : '#f8fafc',
                    cursor: ok ? 'pointer' : 'not-allowed',
                    opacity: ok ? 1 : 0.45,
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}
                >
                  <div style={{ fontSize: 28 }}>{v.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{v.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Maks {v.maxKg.toLocaleString('id-ID')} kg</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: selected ? 'var(--primary)' : 'var(--text)' }}>
                      {formatPrice(v.fee)}
                    </div>
                    {selected && <i className="fas fa-check-circle" style={{ color: 'var(--primary)', fontSize: 14 }} />}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep('address')} style={{ flex: 1, background: '#f1f5f9', color: 'var(--text)', border: 'none', borderRadius: 12, padding: '14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              ← Kembali
            </button>
            <button onClick={() => setStep('payment')} style={{ flex: 2, background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              Pilih Pembayaran →
            </button>
          </div>
        </div>
      )}

      {/* STEP: Payment */}
      {step === 'payment' && (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {PAYMENT_OPTIONS.map((p) => (
              <div
                key={p.method}
                onClick={() => setPaymentMethod(p.method)}
                style={{
                  padding: '14px 16px', borderRadius: 12,
                  border: `2px solid ${paymentMethod === p.method ? 'var(--primary)' : 'var(--border)'}`,
                  background: paymentMethod === p.method ? 'rgba(5,150,105,0.05)' : 'var(--bg-card)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14,
                }}
              >
                <i className={p.icon} style={{ fontSize: 20, color: paymentMethod === p.method ? 'var(--primary)' : 'var(--text-muted)', width: 24 }} />
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{p.label}</span>
                {paymentMethod === p.method && <i className="fas fa-check-circle" style={{ color: 'var(--primary)' }} />}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep('vehicle')} style={{ flex: 1, background: '#f1f5f9', color: 'var(--text)', border: 'none', borderRadius: 12, padding: '14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              ← Kembali
            </button>
            <button onClick={() => setStep('confirm')} style={{ flex: 2, background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              Review Pesanan →
            </button>
          </div>
        </div>
      )}

      {/* STEP: Confirm */}
      {step === 'confirm' && (
        <form onSubmit={handleSubmit}>
          {/* Items */}
          <div className="card" style={{ padding: '14px 16px', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Item Pesanan</div>
            {items.map((item) => (
              <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: 'var(--text)' }}>{item.name} ({item.quantity} kg)</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Address */}
          <div className="card" style={{ padding: '14px 16px', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dikirim ke</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{address.name} · {address.phone}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{address.street}, {address.city}, {address.province} {address.postal}</div>
          </div>

          {/* Totals */}
          <div className="card" style={{ padding: '14px 16px', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ringkasan Biaya</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Ongkir ({selectedVehicle.label})</span>
              <span>{formatPrice(selectedVehicle.fee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700 }}>
              <span>Total</span>
              <span style={{ color: '#059669' }}>{formatPrice(total)}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              Bayar via: {PAYMENT_OPTIONS.find((p) => p.method === paymentMethod)?.label}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={() => setStep('payment')} style={{ flex: 1, background: '#f1f5f9', color: 'var(--text)', border: 'none', borderRadius: 12, padding: '14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              ← Kembali
            </button>
            <button
              type="submit"
              disabled={isLoading}
              style={{ flex: 2, background: '#059669', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1 }}
            >
              {isLoading ? 'Memproses...' : '✓ Buat Pesanan'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
