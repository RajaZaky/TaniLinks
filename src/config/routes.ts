export const ROUTES = {
  // Public
  HOME: '/',
  BLOG: '/blog',
  ARTICLE: '/blog/:slug',
  BANTUAN: '/bantuan',
  KARIR: '/karir',
  KONTAK: '/kontak',
  PRIVASI: '/privasi',
  STATUS: '/status',
  TENTANG: '/tentang',

  // Petani
  PETANI_DASHBOARD: '/petani/dashboard',
  PETANI_PASAR: '/petani/pasar',
  PETANI_MARKET_MAP: '/petani/pasar/map',
  PETANI_MARKETPLACE: '/petani/marketplace',
  PETANI_PRODUCT_DETAIL: '/petani/marketplace/:productId',
  PETANI_CROPS: '/petani/komoditas/:id',
  PETANI_DATA_VIEW: '/petani/data-view',
  PETANI_PREDICTION: '/petani/prediction',
  PETANI_FARM_PLANNING: '/petani/farm-planning',
  PETANI_CART: '/petani/cart',
  PETANI_CHECKOUT: '/petani/checkout',
  PETANI_CHECK: '/petani/check',
  PETANI_FRESH_CHECK: '/petani/check/fresh',
  PETANI_DISTRIBUTION_CHECK: '/petani/check/distribution',
  PETANI_DISTRIBUTION: '/petani/distribution',
  PETANI_FORUM: '/petani/forum',
  PETANI_FORUM_CREATE: '/petani/forum/create',
  PETANI_FORUM_THREAD: '/petani/forum/:threadId',
  PETANI_PROFILE: '/petani/profile',
  PETANI_MY_STORE: '/petani/my-store',
  PETANI_ADD_PRODUCT: '/petani/my-store/add',
  PETANI_EDIT_PRODUCT: '/petani/my-store/:productId/edit',
  PETANI_SELLER_ORDERS: '/petani/my-store/orders',
  PETANI_PENDAPATAN: '/petani/my-store/pendapatan',

  // Buyer
  BUYER_DASHBOARD: '/buyer/dashboard',
  BUYER_MARKETPLACE: '/buyer/marketplace',
  BUYER_MARKETPLACE_DETAIL: '/buyer/marketplace/:productId',
  BUYER_PASAR: '/buyer/pasar',
  BUYER_KERANJANG: '/buyer/keranjang',
  BUYER_PESANAN: '/buyer/pesanan',
  BUYER_ORDER_DETAIL: '/buyer/pesanan/:orderId',
  BUYER_PROFILE: '/buyer/profile',
  BUYER_NOTIFIKASI: '/buyer/notifikasi',

  // Buyer checkout
  BUYER_CHECKOUT: '/buyer/checkout',

  // Driver
  DRIVER_DASHBOARD: '/driver/dashboard',
  DRIVER_ORDERS: '/driver/orders',
  DRIVER_ACTIVE: '/driver/active',
  DRIVER_RIWAYAT: '/driver/riwayat',
  DRIVER_PENDAPATAN: '/driver/pendapatan',
  DRIVER_KENDARAAN: '/driver/kendaraan',
  DRIVER_PROFILE: '/driver/profile',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
