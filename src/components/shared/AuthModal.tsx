import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './Modal';
import { Button } from './Button';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../stores/authStore';
import { ROUTES } from '../../config/routes';
import type { UserRole } from '../../types/models';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
}

const ROLE_ROUTES: Record<UserRole, string> = {
  petani: ROUTES.PETANI_DASHBOARD,
  pengepul: ROUTES.BUYER_DASHBOARD,
  buyer: ROUTES.BUYER_DASHBOARD,
  driver: ROUTES.DRIVER_DASHBOARD,
};

const REGISTER_ROLES: { role: UserRole; icon: string; name: string; desc: string }[] = [
  { role: 'petani', icon: 'fas fa-seedling', name: 'Petani', desc: 'Jual hasil panen saya' },
  { role: 'buyer', icon: 'fas fa-store', name: 'Buyer', desc: 'Beli komoditas pertanian' },
  { role: 'driver', icon: 'fas fa-truck-moving', name: 'Driver', desc: 'Antar komoditas pertanian' },
];

export function AuthModal({ isOpen, onClose, defaultMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [emailSent, setEmailSent] = useState(false);
  const { login, register, isLoading, error } = useAuth();
  const navigate = useNavigate();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [registerRole, setRegisterRole] = useState<UserRole>('petani');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerProvince, setRegisterProvince] = useState('');

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await login(loginEmail, loginPassword);
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        navigate(ROLE_ROUTES[currentUser.role] ?? ROUTES.HOME);
      }
      onClose();
    } catch {
      // Error handled by store
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await register(registerEmail, registerPassword, registerName, registerRole, registerProvince);
      const state = useAuthStore.getState();
      if (state.session && state.user) {
        // Auto-confirmed — langsung masuk ke dashboard
        navigate(ROLE_ROUTES[state.user.role] ?? ROUTES.HOME);
        onClose();
      } else if (state.user) {
        // Email confirmation required — tunjukkan pesan
        setEmailSent(true);
      }
    } catch {
      // Error sudah di-set oleh store
    }
  };

  if (emailSent) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Cek Email Anda" subtitle="">
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <i className="fas fa-envelope-open-text" style={{ fontSize: 48, color: 'var(--primary)', marginBottom: 16 }} />
          <p style={{ color: 'var(--text)', marginBottom: 8, fontWeight: 600 }}>
            Link konfirmasi terkirim ke:
          </p>
          <p style={{ color: 'var(--primary)', fontWeight: 700, marginBottom: 16 }}>
            {registerEmail}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
            Buka email Anda dan klik link konfirmasi untuk mengaktifkan akun, lalu masuk kembali.
          </p>
          <Button variant="primary" onClick={() => { setEmailSent(false); setMode('login'); }}>
            Ke Halaman Masuk
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'login' ? 'Masuk ke TaniLink' : 'Daftar Akun Baru'}
      subtitle={
        mode === 'login'
          ? 'Masuk dengan akun Anda'
          : 'Pilih peran Anda di ekosistem TaniLink'
      }
    >
      {error && (
        <div style={{
          padding: '8px 12px', background: '#fef2f2', color: '#991b1b',
          borderRadius: '8px', marginBottom: '12px', fontSize: '12px',
        }}>
          {error}
        </div>
      )}

      {mode === 'login' ? (
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Masukkan email"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Masukkan password"
              required
            />
          </div>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Masuk'}
          </Button>
          <div className="auth-switch">
            Belum punya akun?{' '}
            <a onClick={() => setMode('register')} style={{ cursor: 'pointer' }}>Daftar</a>
          </div>
        </form>
      ) : (
        <form onSubmit={handleRegister}>
          {/* Role selector */}
          <div className="role-selector">
            {REGISTER_ROLES.map((r) => (
              <div
                key={r.role}
                className={`role-option ${registerRole === r.role ? 'selected' : ''}`}
                onClick={() => setRegisterRole(r.role)}
              >
                <i className={r.icon} />
                <div className="role-name">{r.name}</div>
                <div className="role-desc">{r.desc}</div>
              </div>
            ))}
          </div>

          {/* Driver info note */}
          {registerRole === 'driver' && (
            <div style={{
              padding: '8px 12px', background: 'rgba(59,130,246,0.08)',
              color: '#1d4ed8', borderRadius: 8, marginBottom: 12, fontSize: 12,
              display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <i className="fas fa-info-circle" style={{ marginTop: 1, flexShrink: 0 }} />
              <span>Setelah mendaftar, upload dokumen kendaraan (SIM, STNK) untuk mulai menerima order.</span>
            </div>
          )}

          {/* Buyer type info note */}
          {registerRole === 'buyer' && (
            <div style={{
              padding: '8px 12px', background: 'rgba(5,150,105,0.08)',
              color: '#065f46', borderRadius: 8, marginBottom: 12, fontSize: 12,
              display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <i className="fas fa-info-circle" style={{ marginTop: 1, flexShrink: 0 }} />
              <span>Sebagai Buyer, Anda dapat membeli dari petani langsung. Jenis buyer (Restoran, Pengepul, dll.) bisa diatur setelah mendaftar di halaman profil.</span>
            </div>
          )}

          <div className="form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              value={registerName}
              onChange={(e) => setRegisterName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={registerEmail}
              onChange={(e) => setRegisterEmail(e.target.value)}
              placeholder="Masukkan email"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
            />
          </div>
          <div className="form-group">
            <label>Provinsi</label>
            <select
              value={registerProvince}
              onChange={(e) => setRegisterProvince(e.target.value)}
              required
            >
              <option value="">Pilih provinsi</option>
              <option>Aceh</option>
              <option>Sumatera Utara</option>
              <option>Sumatera Barat</option>
              <option>Riau</option>
              <option>Jambi</option>
              <option>Sumatera Selatan</option>
              <option>Bengkulu</option>
              <option>Lampung</option>
              <option>DKI Jakarta</option>
              <option>Jawa Barat</option>
              <option>Jawa Tengah</option>
              <option>DI Yogyakarta</option>
              <option>Jawa Timur</option>
              <option>Banten</option>
              <option>Bali</option>
              <option>Nusa Tenggara Barat</option>
              <option>Nusa Tenggara Timur</option>
              <option>Kalimantan Barat</option>
              <option>Kalimantan Tengah</option>
              <option>Kalimantan Selatan</option>
              <option>Kalimantan Timur</option>
              <option>Kalimantan Utara</option>
              <option>Sulawesi Utara</option>
              <option>Sulawesi Tengah</option>
              <option>Sulawesi Selatan</option>
              <option>Sulawesi Tenggara</option>
              <option>Gorontalo</option>
              <option>Sulawesi Barat</option>
              <option>Maluku</option>
              <option>Maluku Utara</option>
              <option>Papua Barat</option>
              <option>Papua</option>
            </select>
          </div>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Daftar Gratis'}
          </Button>
          <div className="auth-switch">
            Sudah punya akun?{' '}
            <a onClick={() => setMode('login')} style={{ cursor: 'pointer' }}>Masuk</a>
          </div>
        </form>
      )}
    </Modal>
  );
}
