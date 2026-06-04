import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROUTES } from '../../config/routes';
import type { UserRole } from '../../types/models';

interface NavItem {
  label?: string;
  items: { to: string; icon: string; label: string; badge?: number }[];
}

const PETANI_NAV: NavItem[] = [
  { label: 'Utama', items: [
    { to: ROUTES.PETANI_DASHBOARD, icon: 'fas fa-th-large', label: 'Dashboard' },
    { to: ROUTES.PETANI_PASAR, icon: 'fas fa-map-marked-alt', label: 'Pasar' },
    { to: ROUTES.PETANI_MARKETPLACE, icon: 'fas fa-store', label: 'Marketplace' },
  ]},
  { label: 'Toko', items: [
    { to: ROUTES.PETANI_MY_STORE, icon: 'fas fa-store-alt', label: 'Produk Saya' },
    { to: ROUTES.PETANI_SELLER_ORDERS, icon: 'fas fa-receipt', label: 'Pesanan Masuk' },
    { to: ROUTES.PETANI_PENDAPATAN, icon: 'fas fa-wallet', label: 'Pendapatan' },
  ]},
  { label: 'Bisnis', items: [
    { to: ROUTES.PETANI_CHECK, icon: 'fas fa-clipboard-check', label: 'Check' },
    { to: ROUTES.PETANI_FARM_PLANNING, icon: 'fas fa-calendar-alt', label: 'Farm Planning' },
    { to: ROUTES.PETANI_DATA_VIEW, icon: 'fas fa-chart-line', label: 'Data View' },
  ]},
  { label: 'Lainnya', items: [
    { to: ROUTES.PETANI_PROFILE, icon: 'fas fa-user', label: 'Profil' },
    { to: '#', icon: 'fas fa-bell', label: 'Notifikasi', badge: 3 },
  ]},
];

const BUYER_NAV: NavItem[] = [
  { label: 'Utama', items: [
    { to: ROUTES.BUYER_DASHBOARD, icon: 'fas fa-th-large', label: 'Dashboard' },
    { to: ROUTES.BUYER_PASAR, icon: 'fas fa-map-marked-alt', label: 'Pasar' },
    { to: ROUTES.BUYER_MARKETPLACE, icon: 'fas fa-store', label: 'Marketplace' },
  ]},
  { label: 'Pesanan', items: [
    { to: ROUTES.BUYER_KERANJANG, icon: 'fas fa-shopping-cart', label: 'Keranjang' },
    { to: ROUTES.BUYER_PESANAN, icon: 'fas fa-truck', label: 'Pesanan Saya' },
  ]},
  { label: 'Lainnya', items: [
    { to: ROUTES.BUYER_PROFILE, icon: 'fas fa-user', label: 'Profil' },
    { to: ROUTES.BUYER_NOTIFIKASI, icon: 'fas fa-bell', label: 'Notifikasi' },
  ]},
];

const DRIVER_NAV: NavItem[] = [
  { label: 'Utama', items: [
    { to: ROUTES.DRIVER_DASHBOARD, icon: 'fas fa-th-large', label: 'Dashboard' },
    { to: ROUTES.DRIVER_ORDERS, icon: 'fas fa-clipboard-list', label: 'Order Tersedia' },
    { to: ROUTES.DRIVER_ACTIVE, icon: 'fas fa-truck-moving', label: 'Pengiriman Aktif' },
  ]},
  { label: 'Riwayat', items: [
    { to: ROUTES.DRIVER_RIWAYAT, icon: 'fas fa-history', label: 'Riwayat Kirim' },
    { to: ROUTES.DRIVER_PENDAPATAN, icon: 'fas fa-wallet', label: 'Pendapatan' },
  ]},
  { label: 'Akun', items: [
    { to: ROUTES.DRIVER_KENDARAAN, icon: 'fas fa-car', label: 'Kendaraan' },
    { to: ROUTES.DRIVER_PROFILE, icon: 'fas fa-user', label: 'Profil' },
  ]},
];

const NAV_MAP: Record<UserRole, NavItem[]> = {
  petani: PETANI_NAV,
  buyer: BUYER_NAV,
  pengepul: BUYER_NAV,
  driver: DRIVER_NAV,
};

const ROLE_LABELS: Record<UserRole, string> = {
  petani: 'Petani',
  pengepul: 'Pengepul',
  buyer: 'Buyer',
  driver: 'Driver',
};

const ROLE_ICONS: Record<UserRole, string> = {
  petani: 'fas fa-seedling',
  pengepul: 'fas fa-warehouse',
  buyer: 'fas fa-store',
  driver: 'fas fa-truck-moving',
};

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const navItems = user ? (NAV_MAP[user.role] ?? []) : [];

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Anda telah keluar', 'success');
      navigate('/');
    } catch {
      showToast('Gagal keluar', 'error');
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <i className="fas fa-leaf" style={{ color: 'var(--primary-light)', fontSize: 20 }} />
        <div className="logo">Tani<span>Link</span></div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.label}>
            {section.label && <div className="nav-label">{section.label}</div>}
            {section.items.map((item) => (
              <NavLink key={item.to} to={item.to} end>
                <i className={item.icon} />
                {item.label}
                {item.badge && <span className="badge">{item.badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="avatar">
              {user?.avatar_initial || user?.full_name?.charAt(0).toUpperCase() || '?'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="name" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user?.full_name || 'User'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                {user?.role && (
                  <i
                    className={ROLE_ICONS[user.role]}
                    style={{ fontSize: 10, opacity: 0.6 }}
                  />
                )}
                <div className="role" style={{ fontSize: 11, opacity: 0.7 }}>
                  {user?.role ? ROLE_LABELS[user.role] : 'User'}
                </div>
              </div>
            </div>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); handleLogout(); }}
              style={{ color: 'rgba(255,255,255,.4)', fontSize: 14, padding: '4px' }}
              title="Keluar"
            >
              <i className="fas fa-sign-out-alt" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
