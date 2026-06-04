import { NavLink } from 'react-router-dom';
import type { UserRole } from '../../types/models';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';

interface BottomNavItem {
  to: string;
  icon: string;
  label: string;
}

const PETANI_ITEMS: BottomNavItem[] = [
  { to: ROUTES.PETANI_DASHBOARD, icon: 'fas fa-th-large', label: 'Beranda' },
  { to: ROUTES.PETANI_PASAR, icon: 'fas fa-map-marked-alt', label: 'Pasar' },
  { to: ROUTES.PETANI_MARKETPLACE, icon: 'fas fa-store', label: 'Marketplace' },
  { to: ROUTES.PETANI_CHECK, icon: 'fas fa-clipboard-check', label: 'Check' },
  { to: ROUTES.PETANI_PROFILE, icon: 'fas fa-user', label: 'Profil' },
];

const BUYER_ITEMS: BottomNavItem[] = [
  { to: ROUTES.BUYER_DASHBOARD, icon: 'fas fa-th-large', label: 'Beranda' },
  { to: ROUTES.BUYER_MARKETPLACE, icon: 'fas fa-store', label: 'Marketplace' },
  { to: ROUTES.BUYER_KERANJANG, icon: 'fas fa-shopping-cart', label: 'Keranjang' },
  { to: ROUTES.BUYER_PESANAN, icon: 'fas fa-truck', label: 'Pesanan' },
  { to: ROUTES.BUYER_PROFILE, icon: 'fas fa-user', label: 'Profil' },
];

const DRIVER_ITEMS: BottomNavItem[] = [
  { to: ROUTES.DRIVER_DASHBOARD, icon: 'fas fa-th-large', label: 'Beranda' },
  { to: ROUTES.DRIVER_ORDERS, icon: 'fas fa-clipboard-list', label: 'Order' },
  { to: ROUTES.DRIVER_ACTIVE, icon: 'fas fa-truck-moving', label: 'Aktif' },
  { to: ROUTES.DRIVER_PENDAPATAN, icon: 'fas fa-wallet', label: 'Pendapatan' },
  { to: ROUTES.DRIVER_PROFILE, icon: 'fas fa-user', label: 'Profil' },
];

const BOTTOM_NAV_MAP: Record<UserRole, BottomNavItem[]> = {
  petani: PETANI_ITEMS,
  buyer: BUYER_ITEMS,
  pengepul: BUYER_ITEMS,
  driver: DRIVER_ITEMS,
};

export function BottomNav() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;
  const items = BOTTOM_NAV_MAP[user.role] ?? [];

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end className="bottom-nav-item">
            <i className={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
