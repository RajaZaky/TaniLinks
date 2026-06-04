import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getOrderCount } from '../../services/supabase/buyer';

const BUYER_TYPE_LABEL: Record<string, string> = {
  individual: 'Individual', pengepul: 'Pengepul', restaurant: 'Restoran',
  f_and_b: 'F&B Company', retail: 'Retail', distributor: 'Distributor',
  hotel: 'Hotel', pasar_induk: 'Pasar Induk', umkm: 'UMKM',
};

export default function ProfileBuyer() {
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    getOrderCount(user.id).then(setOrderCount).catch(() => {});
  }, [user?.id]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {
      showToast('Gagal keluar', 'error');
    }
  };

  const initials = user?.full_name?.charAt(0).toUpperCase() ?? 'B';
  const buyerTypeLabel = user?.buyer_type ? BUYER_TYPE_LABEL[user.buyer_type] ?? user.buyer_type : 'Buyer';

  const menuItems = [
    { icon: 'fas fa-user-edit', label: 'Edit Profil', action: () => showToast('Segera hadir', 'info') },
    { icon: 'fas fa-map-marker-alt', label: 'Alamat Tersimpan', action: () => showToast('Segera hadir', 'info') },
    { icon: 'fas fa-credit-card', label: 'Metode Pembayaran', action: () => showToast('Segera hadir', 'info') },
    { icon: 'fas fa-bell', label: 'Notifikasi', action: () => navigate('/buyer/notifikasi') },
    { icon: 'fas fa-headset', label: 'Bantuan & Dukungan', action: () => showToast('Hubungi support@tanilink.id', 'info') },
  ];

  return (
    <div className="page-content">
      <Topbar title="Profil" breadcrumb="Akun" />

      {/* Profile header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a5f, #2563eb)',
        borderRadius: 16, padding: '20px 16px', color: '#fff',
        textAlign: 'center', marginBottom: 16,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 800, margin: '0 auto 12px',
        }}>
          {initials}
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{user?.full_name ?? 'Buyer'}</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 8 }}>{user?.email}</div>
        <span style={{
          display: 'inline-block', fontSize: 11, fontWeight: 700,
          background: 'rgba(255,255,255,0.2)', padding: '3px 12px', borderRadius: 20,
        }}>
          <i className="fas fa-store" style={{ marginRight: 4 }} />{buyerTypeLabel}
        </span>

        {/* Stats */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 14 }}>
          {[
            { label: 'Pesanan', value: orderCount.toString() },
            { label: 'Provinsi', value: user?.location_province ?? '-' },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{s.value}</div>
              <div style={{ fontSize: 10, opacity: 0.65 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Menu */}
      <div className="card" style={{ padding: 0, marginBottom: 16, overflow: 'hidden' }}>
        {menuItems.map((item, idx) => (
          <button
            key={item.label}
            onClick={item.action}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 20px', background: 'none', border: 'none',
              borderBottom: idx < menuItems.length - 1 ? '1px solid var(--border)' : 'none',
              cursor: 'pointer', textAlign: 'left',
            }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: '#f0f9ff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: '#2563eb',
            }}>
              <i className={item.icon} />
            </div>
            <span style={{ flex: 1, fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>{item.label}</span>
            <i className="fas fa-chevron-right" style={{ fontSize: 12, color: 'var(--text-muted)' }} />
          </button>
        ))}
      </div>

      <button
        onClick={handleLogout}
        style={{
          width: '100%', padding: '14px', borderRadius: 12,
          border: '1px solid #fecaca', background: '#fff',
          color: '#dc2626', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}
      >
        <i className="fas fa-sign-out-alt" />Keluar
      </button>
    </div>
  );
}
