export const USER_ROLES = ['petani', 'pengepul', 'buyer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const KOMODITAS = [
  { id: 1, name: 'Sayuran', icon: '🥬', color: '#16a34a', bg: '#f0fdf4' },
  { id: 2, name: 'Biji-bijian', icon: '🌾', color: '#ca8a04', bg: '#fefce8' },
  { id: 3, name: 'Buah-buahan', icon: '🥭', color: '#ea580c', bg: '#fff7ed' },
  { id: 4, name: 'Umbi-umbian', icon: '🥔', color: '#854d0e', bg: '#fefce8' },
  { id: 5, name: 'Rempah-rempah', icon: '🫚', color: '#b45309', bg: '#fffbeb' },
] as const;

export const PROVINCES_INDONESIA = [
  'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi',
  'Sumatera Selatan', 'Bengkulu', 'Lampung', 'Kep. Bangka Belitung', 'Kep. Riau',
  'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur',
  'Banten', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
  'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara',
  'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan', 'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat',
  'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat',
] as const;

export const MARKETPLACE_CATEGORIES = ['sayuran', 'buah', 'biji', 'rempah', 'umbi', 'organik'] as const;

export const FORUM_CATEGORIES = ['harga', 'distribusi', 'hama', 'panen', 'logistik', 'freshcheck', 'marketplace'] as const;

export const THEME_MAP: Record<UserRole, string> = {
  petani: 'theme-petani',
  pengepul: 'theme-pengepul',
  buyer: 'theme-buyer',
};

export function formatPrice(p: number): string {
  return 'Rp ' + p.toLocaleString('id-ID');
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#059669';
  if (score >= 55) return '#d97706';
  if (score >= 30) return '#f97316';
  return '#dc2626';
}

export function getPriceMapColor(price: number): string {
  if (price < 15000) return '#22c55e';
  if (price < 20000) return '#84cc16';
  if (price < 25000) return '#eab308';
  if (price < 30000) return '#f97316';
  if (price < 35000) return '#ef4444';
  return '#b91c1c';
}

export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
