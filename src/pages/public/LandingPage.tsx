import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthModal } from '../../components/shared/AuthModal';
import { Button } from '../../components/shared/Button';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';

export default function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const navigate = useNavigate();

  // Only auto-redirect after session has been verified (isLoading: false).
  // Prevents stale localStorage from redirecting before Supabase confirms the session.
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && user) {
      const roleRoutes: Record<string, string> = {
        petani: ROUTES.PETANI_DASHBOARD,
        pengepul: ROUTES.BUYER_DASHBOARD,
        buyer: ROUTES.BUYER_DASHBOARD,
        driver: ROUTES.DRIVER_DASHBOARD,
      };
      navigate(roleRoutes[user.role] ?? ROUTES.HOME);
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <a href="/" className="nav-logo">
          <i className="fas fa-leaf" /> TaniLink
        </a>
        <div className="nav-links">
          <a href="#features">Fitur</a>
          <a href="#how">Cara Kerja</a>
          <a href="#testimonials">Testimoni</a>
          <button className="btn-login" onClick={() => openAuth('login')}>Masuk</button>
          <button className="btn-register" onClick={() => openAuth('register')}>Daftar Gratis</button>
        </div>
        <div className="hamburger" onClick={() => document.querySelector('.nav-links')?.classList.toggle('open')}>
          <span /><span /><span />
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="fas fa-robot" /> Didukung AI & Data Real-time
          </div>
          <h1>Bertani <span>Lebih Cerdas</span><br />Panen <span>Lebih Untung</span></h1>
          <p>Platform agritech berbasis AI yang memberdayakan petani, pengepul, dan buyer dengan data harga real-time, prediksi pasar, dan distribusi cerdas.</p>
          <div className="hero-buttons">
            <button className="btn btn-primary btn-lg" onClick={() => openAuth('register')}>
              <i className="fas fa-rocket" /> Mulai Gratis
            </button>
            <a href="#features" className="btn btn-outline btn-lg">
              <i className="fas fa-play" /> Lihat Demo
            </a>
          </div>
          <div className="hero-stats">
            <div><div className="num">14+ Juta</div><div className="label">Petani Terjangkau</div></div>
            <div><div className="num">50+</div><div className="label">Komoditas</div></div>
            <div><div className="num">34</div><div className="label">Provinsi Aktif</div></div>
          </div>
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&h=400&fit=crop" alt="Petani Indonesia" />
        </div>
      </section>

      {/* Features */}
      <section className="features" id="features">
        <div className="container text-center">
          <h2 className="section-title">Solusi Lengkap Rantai Pasok Agrikultur</h2>
          <p className="section-sub">Tiga pilar utama untuk ekosistem pertanian yang transparan, prediktif, dan terhubung</p>
        </div>
        <div className="container">
          <div className="features-grid">
            <div className="feature-card"><div className="feature-icon green"><i className="fas fa-chart-line" /></div><h3>Market Intelligence</h3><p>Peta harga choropleth real-time, data historis ala TradingView, dan deteksi anomali harga.</p></div>
            <div className="feature-card"><div className="feature-icon blue"><i className="fas fa-brain" /></div><h3>Harvest Planning</h3><p>Simulasi siklus tanam berbasis AI dengan prediksi harga 30/60/90 hari.</p></div>
            <div className="feature-card"><div className="feature-icon amber"><i className="fas fa-truck" /></div><h3>Smart Distribution</h3><p>Matching otomatis petani ke pengepul dan traceability blockchain via QR code.</p></div>
            <div className="feature-card"><div className="feature-icon green"><i className="fas fa-map-marked-alt" /></div><h3>Market Map</h3><p>Visualisasi geospasial hingga level kabupaten dengan 7 gradasi harga.</p></div>
            <div className="feature-card"><div className="feature-icon blue"><i className="fas fa-chart-bar" /></div><h3>Data View Pro</h3><p>Antarmuka charting gaya TradingView untuk analisis teknikal.</p></div>
            <div className="feature-card"><div className="feature-icon amber"><i className="fas fa-qrcode" /></div><h3>Blockchain Traceability</h3><p>QR code untuk verifikasi asal produk, tanggal panen, dan grade kualitas.</p></div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how">
        <div className="container text-center">
          <h2 className="section-title">Bagaimana Cara Kerjanya?</h2>
          <p className="section-sub">Empat langkah mudah untuk memulai ekosistem pertanian cerdas</p>
        </div>
        <div className="container">
          <div className="steps-grid">
            <div className="step"><div className="step-num">1</div><h4>Daftar Akun</h4><p>Pilih peran Anda: Petani, Pengepul, atau Buyer.</p></div>
            <div className="step"><div className="step-num">2</div><h4>Eksplorasi Data</h4><p>Akses dashboard harga real-time dan peta choropleth.</p></div>
            <div className="step"><div className="step-num">3</div><h4>Rencanakan & Transaksi</h4><p>Gunakan prediksi AI untuk timing tanam/panen.</p></div>
            <div className="step"><div className="step-num">4</div><h4>Verifikasi & Tumbuh</h4><p>Traceability QR untuk setiap transaksi.</p></div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials" id="testimonials">
        <div className="container text-center">
          <h2 className="section-title">Apa Kata Pengguna?</h2>
          <p className="section-sub">Dengarkan langsung dari petani, pengepul, dan buyer yang sudah merasakan manfaat TaniLink</p>
        </div>
        <div className="container">
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="stars">{'★'.repeat(5)}</div>
              <p>"Dulu saya jual cabai 15% di bawah harga pasar. Sekarang pakai TaniLink, saya tahu harga pas dan bisa nawar ke pengepul dengan percaya diri."</p>
              <div className="author">
                <div className="author-avatar" style={{ background: '#059669' }}>SP</div>
                <div><div className="author-name">Suparman</div><div className="author-role">Petani Cabai, Jawa Tengah</div></div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">{'★'.repeat(5)}</div>
              <p>"Fitur prediksi permintaan membantu saya antisipasi stok. Waktu Lebaran kemarin, saya bisa siapkan 3 kali lipat stok."</p>
              <div className="author">
                <div className="author-avatar" style={{ background: '#2563eb' }}>HR</div>
                <div><div className="author-name">Haji Rahmat</div><div className="author-role">Pengepul, Sumatera Utara</div></div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">{'★'.repeat(5)}</div>
              <p>"Traceability QR di TaniLink bikin audit supplier jadi mudah. Sekarang saya bisa verifikasi asal produk dalam 5 detik."</p>
              <div className="author">
                <div className="author-avatar" style={{ background: '#d97706' }}>DW</div>
                <div><div className="author-name">Dewi Wijaya</div><div className="author-role">Procurement Manager</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '60px 16px', background: 'linear-gradient(135deg,#022c22,#047857)', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12 }}>Siap Bertani Lebih Cerdas?</h2>
          <p style={{ fontSize: 15, opacity: .8, marginBottom: 28, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto' }}>
            Gabung bersama ribuan petani, pengepul, dan buyer yang sudah menggunakan TaniLink.
          </p>
          <button
            onClick={() => openAuth('register')}
            className="btn"
            style={{ background: '#fff', color: '#047857', fontSize: 14, padding: '12px 32px', borderRadius: 12, fontWeight: 600 }}
          >
            <i className="fas fa-rocket" /> Daftar Gratis Sekarang
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 16 }}>
                <i className="fas fa-leaf" style={{ color: '#34d399' }} /> TaniLink
              </div>
              <p>Platform agritech berbasis AI yang memberdayakan ekosistem pertanian Indonesia.</p>
            </div>
            <div>
              <h3>Produk</h3>
              <a href="#features">Market Intelligence</a>
              <a href="#features">Harvest Planning</a>
              <a href="#features">Smart Distribution</a>
              <a href="#features">Traceability</a>
            </div>
            <div>
              <h3>Perusahaan</h3>
              <a href={ROUTES.TENTANG}>Tentang</a>
              <a href={ROUTES.BLOG}>Blog</a>
              <a href={ROUTES.KARIR}>Karir</a>
              <a href={ROUTES.KONTAK}>Kontak</a>
            </div>
            <div>
              <h3>Dukungan</h3>
              <a href={ROUTES.BANTUAN}>Pusat Bantuan</a>
              <a href={ROUTES.STATUS}>Status</a>
              <a href={ROUTES.PRIVASI}>Kebijakan Privasi</a>
            </div>
          </div>
          <div className="footer-bottom">
            © 2025 TaniLink Platform. Dibangun untuk petani Indonesia.
          </div>
        </div>
      </footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultMode={authMode} />
    </>
  );
}
