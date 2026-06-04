import { createBrowserRouter, Navigate, useRouteError } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { lazy } from 'react';

function RouteErrorPage() {
  const error = useRouteError() as { status?: number; statusText?: string; message?: string } | null;
  const status = error?.status ?? 0;
  const message = error?.statusText ?? error?.message ?? 'Terjadi kesalahan tak terduga';

  if (status === 404) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: 24 }}>
        <i className="fas fa-map-signs" style={{ fontSize: 56, color: '#cbd5e1', marginBottom: 20 }} />
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>Halaman Tidak Ditemukan</h1>
        <p style={{ color: '#64748b', marginBottom: 28 }}>URL yang Anda akses tidak ada.</p>
        <a href="/" style={{ background: '#059669', color: '#fff', padding: '10px 24px', borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>
          Kembali ke Beranda
        </a>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: 24 }}>
      <i className="fas fa-exclamation-triangle" style={{ fontSize: 48, color: '#f59e0b', marginBottom: 16 }} />
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>Terjadi Kesalahan</h1>
      <code style={{ background: '#f1f5f9', padding: '6px 12px', borderRadius: 6, color: '#dc2626', fontSize: 13, marginBottom: 20 }}>
        {message}
      </code>
      <a href="/" style={{ background: '#059669', color: '#fff', padding: '10px 24px', borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>
        Kembali ke Beranda
      </a>
    </div>
  );
}

// Public pages
const LandingPage = lazy(() => import('../pages/public/LandingPage'));
const BlogPage = lazy(() => import('../pages/public/BlogPage'));
const ArticlePage = lazy(() => import('../pages/public/ArticlePage'));
const HelpPage = lazy(() => import('../pages/public/HelpPage'));
const CareersPage = lazy(() => import('../pages/public/CareersPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));
const PrivacyPage = lazy(() => import('../pages/public/PrivacyPage'));
const StatusPage = lazy(() => import('../pages/public/StatusPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));

// Petani pages
const DashboardPetani = lazy(() => import('../pages/petani/DashboardPetani'));
const PasarPage = lazy(() => import('../pages/petani/PasarPage'));
const MarketplacePage = lazy(() => import('../pages/petani/MarketplacePage'));
const FarmPlanningPage = lazy(() => import('../pages/petani/FarmPlanningPage'));
const CartPage = lazy(() => import('../pages/petani/CartPage'));
const CheckoutPage = lazy(() => import('../pages/petani/CheckoutPage'));
const CheckPage = lazy(() => import('../pages/petani/CheckPage'));
const ForumPage = lazy(() => import('../pages/petani/ForumPage'));
const ProfilePage = lazy(() => import('../pages/petani/ProfilePage'));
const CropsPage = lazy(() => import('../pages/petani/CropsPage'));
const DataViewPage = lazy(() => import('../pages/petani/DataViewPage'));
const PredictionPage = lazy(() => import('../pages/petani/PredictionPage'));
const DistributionPage = lazy(() => import('../pages/petani/DistributionPage'));
const ThreadPage = lazy(() => import('../pages/petani/ThreadPage'));
const CreatePostPage = lazy(() => import('../pages/petani/CreatePostPage'));
const MarketMapPage = lazy(() => import('../pages/petani/MarketMapPage'));
const ProductDetailPage = lazy(() => import('../pages/petani/ProductDetailPage'));
const MyStorePage = lazy(() => import('../pages/petani/MyStorePage'));
const AddProductPage = lazy(() => import('../pages/petani/AddProductPage'));
const EditProductPage = lazy(() => import('../pages/petani/EditProductPage'));
const SellerOrdersPage = lazy(() => import('../pages/petani/SellerOrdersPage'));
const PendapatanPetani = lazy(() => import('../pages/petani/PendapatanPetani'));

// Buyer pages
const DashboardBuyer = lazy(() => import('../pages/buyer/DashboardBuyer'));
const MarketplaceBuyer = lazy(() => import('../pages/buyer/MarketplaceBuyer'));
const PasarBuyer = lazy(() => import('../pages/buyer/PasarBuyer'));
const KeranjangBuyer = lazy(() => import('../pages/buyer/KeranjangBuyer'));
const CheckoutBuyer = lazy(() => import('../pages/buyer/CheckoutBuyer'));
const PesananBuyer = lazy(() => import('../pages/buyer/PesananBuyer'));
const OrderDetailBuyer = lazy(() => import('../pages/buyer/OrderDetailBuyer'));
const ProfileBuyer = lazy(() => import('../pages/buyer/ProfileBuyer'));
const NotifikasiBuyer = lazy(() => import('../pages/buyer/NotifikasiBuyer'));

// Driver pages
const DashboardDriver = lazy(() => import('../pages/driver/DashboardDriver'));
const AvailableOrders = lazy(() => import('../pages/driver/AvailableOrders'));
const ActiveDelivery = lazy(() => import('../pages/driver/ActiveDelivery'));
const RiwayatDriver = lazy(() => import('../pages/driver/RiwayatDriver'));
const PendapatanDriver = lazy(() => import('../pages/driver/PendapatanDriver'));
const KendaraanPage = lazy(() => import('../pages/driver/KendaraanPage'));
const ProfilDriver = lazy(() => import('../pages/driver/ProfilDriver'));

export const router = createBrowserRouter([
  // Public routes
  { path: ROUTES.HOME, element: <LandingPage />, errorElement: <RouteErrorPage /> },
  { path: ROUTES.BLOG, element: <BlogPage /> },
  { path: ROUTES.ARTICLE, element: <ArticlePage /> },
  { path: ROUTES.BANTUAN, element: <HelpPage /> },
  { path: ROUTES.KARIR, element: <CareersPage /> },
  { path: ROUTES.KONTAK, element: <ContactPage /> },
  { path: ROUTES.PRIVASI, element: <PrivacyPage /> },
  { path: ROUTES.STATUS, element: <StatusPage /> },
  { path: ROUTES.TENTANG, element: <AboutPage /> },

  // Petani routes
  {
    path: '/petani',
    element: <ProtectedRoute allowedRoles={['petani']} />,
    errorElement: <RouteErrorPage />,
    children: [{
      element: <AppLayout />,
      children: [
        { path: 'dashboard', element: <DashboardPetani /> },
        { path: 'pasar', element: <PasarPage /> },
        { path: 'pasar/map', element: <MarketMapPage /> },
        { path: 'marketplace', element: <MarketplacePage /> },
        { path: 'marketplace/:productId', element: <ProductDetailPage /> },
        { path: 'komoditas/:id', element: <CropsPage /> },
        { path: 'data-view', element: <DataViewPage /> },
        { path: 'prediction', element: <PredictionPage /> },
        { path: 'farm-planning', element: <FarmPlanningPage /> },
        { path: 'cart', element: <CartPage /> },
        { path: 'checkout', element: <CheckoutPage /> },
        { path: 'check', element: <CheckPage /> },
        { path: 'distribution', element: <DistributionPage /> },
        { path: 'forum', element: <ForumPage /> },
        { path: 'forum/create', element: <CreatePostPage /> },
        { path: 'forum/:threadId', element: <ThreadPage /> },
        { path: 'profile', element: <ProfilePage /> },
        { path: 'my-store', element: <MyStorePage /> },
        { path: 'my-store/add', element: <AddProductPage /> },
        { path: 'my-store/:productId/edit', element: <EditProductPage /> },
        { path: 'my-store/orders', element: <SellerOrdersPage /> },
        { path: 'my-store/pendapatan', element: <PendapatanPetani /> },
      ],
    }],
  },

  // Buyer routes
  {
    path: '/buyer',
    element: <ProtectedRoute allowedRoles={['buyer']} />,
    errorElement: <RouteErrorPage />,
    children: [{
      element: <AppLayout />,
      children: [
        { path: 'dashboard', element: <DashboardBuyer /> },
        { path: 'marketplace', element: <MarketplaceBuyer /> },
        { path: 'marketplace/:productId', element: <MarketplaceBuyer /> },
        { path: 'pasar', element: <PasarBuyer /> },
        { path: 'keranjang', element: <KeranjangBuyer /> },
        { path: 'checkout', element: <CheckoutBuyer /> },
        { path: 'pesanan', element: <PesananBuyer /> },
        { path: 'pesanan/:orderId', element: <OrderDetailBuyer /> },
        { path: 'profile', element: <ProfileBuyer /> },
        { path: 'notifikasi', element: <NotifikasiBuyer /> },
      ],
    }],
  },

  // Driver routes
  {
    path: '/driver',
    element: <ProtectedRoute allowedRoles={['driver']} />,
    errorElement: <RouteErrorPage />,
    children: [{
      element: <AppLayout />,
      children: [
        { path: 'dashboard', element: <DashboardDriver /> },
        { path: 'orders', element: <AvailableOrders /> },
        { path: 'active', element: <ActiveDelivery /> },
        { path: 'riwayat', element: <RiwayatDriver /> },
        { path: 'pendapatan', element: <PendapatanDriver /> },
        { path: 'kendaraan', element: <KendaraanPage /> },
        { path: 'profile', element: <ProfilDriver /> },
      ],
    }],
  },

  // Catch-all
  { path: '*', element: <Navigate to={ROUTES.HOME} replace /> },
]);
