import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { supabase } from '../../config/supabase';

interface DriverStats {
  total_deliveries: number;
  total_earnings: number;
  rating: number;
}

export default function ProfilDriver() {
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [stats, setStats] = useState<DriverStats>({ total_deliveries: 0, total_earnings: 0, rating: 5.0 });

  useEffect(() => {
    if (!user?.id) return;
    const fetchStats = async () => {
      try {
        const { data } = await supabase
          .from('drivers')
          .select('total_deliveries, total_earnings, rating')
          .eq('id', user.id)
          .single();
        if (data) setStats(data as DriverStats);
      } catch {
        // Fallback or ignore
      }
    };
    fetchStats();
  }, [user?.id]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {
      showToast('Gagal keluar', 'error');
    }
  };

  const statsItems = [
    { label: 'Pengiriman', value: stats.total_deliveries.toString(), icon: 'fas fa-truck' },
    { label: 'Rating', value: stats.rating?.toFixed(1) ?? '5.0', icon: 'fas fa-star' },
    { label: 'Pendapatan', value: `Rp ${(stats.total_earnings / 1000).toFixed(0)}rb`, icon: 'fas fa-wallet' },
    { label: 'Status', value: 'Aktif', icon: 'fas fa-circle' },
  ];

  const menuItems = [
    { icon: 'fas fa-user-edit', label: 'Edit Profil', action: () => {} },
    { icon: 'fas fa-id-card', label: 'Dokumen Verifikasi', action: () => {} },
    { icon: 'fas fa-university', label: 'Rekening Bank', action: () => {} },
    { icon: 'fas fa-bell', label: 'Pengaturan Notifikasi', action: () => {} },
    { icon: 'fas fa-shield-alt', label: 'Privasi & Keamanan', action: () => {} },
    { icon: 'fas fa-headset', label: 'Bantuan & Dukungan', action: () => {} },
  ];

  return (
    <div className="page-content">
      <Topbar title="Profil Driver" breadcrumb="Driver · Profil" />

      {/* Profile header */}
      <div className="card" style={{ padding: '24px 20px', textAlign: 'center', marginBottom: 20 }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%', background: 'var(--primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 700, color: '#fff', margin: '0 auto 12px',
        }}>
          {user?.avatar_initial || user?.full_name?.charAt(0).toUpperCase() || 'D'}
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
          {user?.full_name || 'Driver'}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
          {user?.email}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
          <span style={{
            fontSize: 12, padding: '3px 10px', borderRadius: 20,
            background: 'rgba(5,150,105,0.1)', color: '#059669', fontWeight: 600,
          }}>
            <i className="fas fa-check-circle" style={{ marginRight: 4 }} />
            Driver Terverifikasi
          </span>
          <span style={{
            fontSize: 12, padding: '3px 10px', borderRadius: 20,
            background: '#f8fafc', color: 'var(--text-muted)',
          }}>
            {user?.location_province || 'Yogyakarta'}
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        {statsItems.map((stat) => (
          <div key={stat.label} className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <i className={stat.icon} style={{ fontSize: 14, color: 'var(--primary)' }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{stat.label}</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Menu list */}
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
              width: 36, height: 36, borderRadius: 10, background: '#f1f5f9',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: 'var(--primary)',
            }}>
              <i className={item.icon} />
            </div>
            <span style={{ flex: 1, fontSize: 14, color: 'var(--text)', fontWeight: 500 }}>
              {item.label}
            </span>
            <i className="fas fa-chevron-right" style={{ fontSize: 12, color: 'var(--text-muted)' }} />
          </button>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          width: '100%', padding: '14px', borderRadius: 12,
          border: '1px solid #fecaca', background: '#fff',
          color: '#dc2626', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}
      >
        <i className="fas fa-sign-out-alt" />
        Keluar
      </button>
    </div>
  );
}
