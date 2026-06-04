import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { StatCard } from '../../components/shared/StatCard';
import { PriceChart } from '../../components/shared/PriceChart';
import { ROUTES } from '../../config/routes';
import { useCommodityChartData } from '../../hooks/useCommodityPriceData';

const COMMODITIES_LIST = [
  'Cabai Merah',
  'Bawang Merah',
  'Beras Premium',
  'Wortel',
  'Kentang',
  'Tomat',
  'Kubis',
  'Mangga',
];

// Synthetic fallback data for non-ML commodities
const commodityPriceData: Record<string, {
  prices30days: { label: string; price: number }[];
  prices12months: { label: string; price: number }[];
  avgPrice: number;
  change: number;
  trend: string;
  volume: string;
}> = {
  'Cabai Merah': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 25000 + Math.sin(i / 2) * 2000 + (i * 100) + Math.random() * 400 })),
    prices12months: [
      { label: 'Jun 24', price: 23000 }, { label: 'Jul 24', price: 24500 }, { label: 'Agu 24', price: 26000 },
      { label: 'Sep 24', price: 25500 }, { label: 'Okt 24', price: 24000 }, { label: 'Nov 24', price: 26500 },
      { label: 'Des 24', price: 29000 }, { label: 'Jan 25', price: 31000 }, { label: 'Feb 25', price: 28000 },
      { label: 'Mar 25', price: 27500 }, { label: 'Apr 25', price: 29000 }, { label: 'Mei 25', price: 28500 },
    ],
    avgPrice: 28500,
    change: 2.4,
    trend: 'Naik',
    volume: '12.450 ton',
  },
  'Bawang Merah': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 16000 + Math.cos(i / 3) * 1500 + Math.random() * 300 })),
    prices12months: [
      { label: 'Jun 24', price: 17500 }, { label: 'Jul 24', price: 16800 }, { label: 'Agu 24', price: 18000 },
      { label: 'Sep 24', price: 19500 }, { label: 'Okt 24', price: 19000 }, { label: 'Nov 24', price: 18500 },
      { label: 'Des 24', price: 20000 }, { label: 'Jan 25', price: 21000 }, { label: 'Feb 25', price: 19500 },
      { label: 'Mar 25', price: 18800 }, { label: 'Apr 25', price: 18000 }, { label: 'Mei 25', price: 18200 },
    ],
    avgPrice: 18200,
    change: -1.2,
    trend: 'Turun',
    volume: '8.200 ton',
  },
  'Beras Premium': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 13800 + i * 25 + Math.random() * 100 })),
    prices12months: [
      { label: 'Jun 24', price: 13200 }, { label: 'Jul 24', price: 13400 }, { label: 'Agu 24', price: 13500 },
      { label: 'Sep 24', price: 13700 }, { label: 'Okt 24', price: 13800 }, { label: 'Nov 24', price: 13900 },
      { label: 'Des 24', price: 14100 }, { label: 'Jan 25', price: 14300 }, { label: 'Feb 25', price: 14400 },
      { label: 'Mar 25', price: 14450 }, { label: 'Apr 25', price: 14480 }, { label: 'Mei 25', price: 14500 },
    ],
    avgPrice: 14500,
    change: 0.8,
    trend: 'Naik',
    volume: '25.600 ton',
  },
  'Wortel': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 10800 + Math.sin(i / 1.5) * 1200 + Math.random() * 300 })),
    prices12months: [
      { label: 'Jun 24', price: 10500 }, { label: 'Jul 24', price: 11000 }, { label: 'Agu 24', price: 11500 },
      { label: 'Sep 24', price: 12000 }, { label: 'Okt 24', price: 11800 }, { label: 'Nov 24', price: 11200 },
      { label: 'Des 24', price: 12500 }, { label: 'Jan 25', price: 12800 }, { label: 'Feb 25', price: 12100 },
      { label: 'Mar 25', price: 11900 }, { label: 'Apr 25', price: 12400 }, { label: 'Mei 25', price: 12800 },
    ],
    avgPrice: 12800,
    change: 3.5,
    trend: 'Naik',
    volume: '5.400 ton',
  },
  'Kentang': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 16500 - i * 30 + Math.cos(i / 2) * 400 })),
    prices12months: [
      { label: 'Jun 24', price: 16000 }, { label: 'Jul 24', price: 15800 }, { label: 'Agu 24', price: 15500 },
      { label: 'Sep 24', price: 15200 }, { label: 'Okt 24', price: 14900 }, { label: 'Nov 24', price: 15100 },
      { label: 'Des 24', price: 15300 }, { label: 'Jan 25', price: 15600 }, { label: 'Feb 25', price: 15800 },
      { label: 'Mar 25', price: 16100 }, { label: 'Apr 25', price: 15900 }, { label: 'Mei 25', price: 15600 },
    ],
    avgPrice: 15600,
    change: -0.5,
    trend: 'Turun',
    volume: '9.800 ton',
  },
  'Tomat': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 9000 + Math.sin(i / 2.5) * 1800 + Math.random() * 200 })),
    prices12months: [
      { label: 'Jun 24', price: 8500 }, { label: 'Jul 24', price: 9200 }, { label: 'Agu 24', price: 9800 },
      { label: 'Sep 24', price: 10400 }, { label: 'Okt 24', price: 11000 }, { label: 'Nov 24', price: 10800 },
      { label: 'Des 24', price: 11200 }, { label: 'Jan 25', price: 11500 }, { label: 'Feb 25', price: 11800 },
      { label: 'Mar 25', price: 12200 }, { label: 'Apr 25', price: 11900 }, { label: 'Mei 25', price: 11200 },
    ],
    avgPrice: 11200,
    change: 5.8,
    trend: 'Naik',
    volume: '7.100 ton',
  },
  'Kubis': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 8500 + Math.cos(i / 4) * 800 + Math.random() * 150 })),
    prices12months: [
      { label: 'Jun 24', price: 8800 }, { label: 'Jul 24', price: 8600 }, { label: 'Agu 24', price: 9000 },
      { label: 'Sep 24', price: 9300 }, { label: 'Okt 24', price: 9500 }, { label: 'Nov 24', price: 9200 },
      { label: 'Des 24', price: 9600 }, { label: 'Jan 25', price: 9900 }, { label: 'Feb 25', price: 9700 },
      { label: 'Mar 25', price: 9500 }, { label: 'Apr 25', price: 9600 }, { label: 'Mei 25', price: 9800 },
    ],
    avgPrice: 9800,
    change: 1.1,
    trend: 'Naik',
    volume: '4.300 ton',
  },
  'Mangga': {
    prices30days: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1} Mei`, price: 24000 - Math.sin(i / 3) * 3000 + Math.random() * 400 })),
    prices12months: [
      { label: 'Jun 24', price: 25000 }, { label: 'Jul 24', price: 23500 }, { label: 'Agu 24', price: 21000 },
      { label: 'Sep 24', price: 19500 }, { label: 'Okt 24', price: 18000 }, { label: 'Nov 24', price: 19500 },
      { label: 'Des 24', price: 22000 }, { label: 'Jan 25', price: 24500 }, { label: 'Feb 25', price: 26000 },
      { label: 'Mar 25', price: 25500 }, { label: 'Apr 25', price: 24000 }, { label: 'Mei 25', price: 22500 },
    ],
    avgPrice: 22500,
    change: -2.1,
    trend: 'Turun',
    volume: '3.600 ton',
  }
};

const provincesBase = [
  { name: 'Aceh', price: 20800, change: 1.1, demand: 'Sedang', buyers: 5 },
  { name: 'Sumatera Utara', price: 22300, change: 0.8, demand: 'Sedang', buyers: 8 },
  { name: 'Sumatera Barat', price: 21500, change: 0.2, demand: 'Sedang', buyers: 6 },
  { name: 'Riau', price: 24000, change: -1.0, demand: 'Sedang', buyers: 4 },
  { name: 'Jambi', price: 19500, change: 0.5, demand: 'Rendah', buyers: 3 },
  { name: 'Sumatera Selatan', price: 19800, change: -0.5, demand: 'Sedang', buyers: 6 },
  { name: 'Bengkulu', price: 18500, change: 1.2, demand: 'Rendah', buyers: 3 },
  { name: 'Lampung', price: 17500, change: 5.2, demand: 'Tinggi', buyers: 7 },
  { name: 'Kep. Bangka Belitung', price: 25000, change: 0.1, demand: 'Rendah', buyers: 2 },
  { name: 'Kep. Riau', price: 27800, change: 0.4, demand: 'Sedang', buyers: 5 },
  { name: 'DKI Jakarta', price: 34000, change: -0.5, demand: 'Sangat Tinggi', buyers: 25 },
  { name: 'Jawa Barat', price: 31200, change: -1.2, demand: 'Sangat Tinggi', buyers: 20 },
  { name: 'Jawa Tengah', price: 28500, change: 2.4, demand: 'Tinggi', buyers: 18 },
  { name: 'DI Yogyakarta', price: 29000, change: 1.8, demand: 'Tinggi', buyers: 12 },
  { name: 'Jawa Timur', price: 25800, change: 3.8, demand: 'Tinggi', buyers: 15 },
  { name: 'Banten', price: 30000, change: -0.8, demand: 'Tinggi', buyers: 14 },
  { name: 'Bali', price: 30200, change: 2.1, demand: 'Tinggi', buyers: 11 },
  { name: 'Nusa Tenggara Barat', price: 19200, change: 1.0, demand: 'Sedang', buyers: 5 },
  { name: 'Nusa Tenggara Timur', price: 18900, change: -3.2, demand: 'Rendah', buyers: 3 },
  { name: 'Kalimantan Barat', price: 23500, change: 0.6, demand: 'Sedang', buyers: 5 },
  { name: 'Kalimantan Tengah', price: 24200, change: -0.3, demand: 'Sedang', buyers: 4 },
  { name: 'Kalimantan Selatan', price: 22800, change: 1.4, demand: 'Sedang', buyers: 6 },
  { name: 'Kalimantan Timur', price: 26700, change: -0.8, demand: 'Rendah', buyers: 4 },
  { name: 'Kalimantan Utara', price: 28000, change: 0.0, demand: 'Rendah', buyers: 2 },
  { name: 'Sulawesi Utara', price: 23000, change: 0.9, demand: 'Sedang', buyers: 5 },
  { name: 'Sulawesi Tengah', price: 22100, change: -1.1, demand: 'Sedang', buyers: 4 },
  { name: 'Sulawesi Selatan', price: 24100, change: 1.5, demand: 'Sedang', buyers: 9 },
  { name: 'Sulawesi Tenggara', price: 21800, change: 0.4, demand: 'Rendah', buyers: 3 },
  { name: 'Gorontalo', price: 20500, change: -0.2, demand: 'Rendah', buyers: 3 },
  { name: 'Sulawesi Barat', price: 21000, change: 0.8, demand: 'Rendah', buyers: 2 },
  { name: 'Maluku', price: 26000, change: 1.7, demand: 'Sedang', buyers: 4 },
  { name: 'Maluku Utara', price: 27500, change: -0.5, demand: 'Rendah', buyers: 3 },
  { name: 'Papua', price: 35400, change: 4.5, demand: 'Sedang', buyers: 3 },
  { name: 'Papua Barat', price: 33800, change: 2.0, demand: 'Rendah', buyers: 2 },
];

export default function DashboardPetani() {
  const navigate = useNavigate();
  const [selectedCommodity, setSelectedCommodity] = useState('Cabai Merah');

  const mlData = useCommodityChartData(selectedCommodity, 'Jawa Tengah');
  const syntheticData = commodityPriceData[selectedCommodity] ?? commodityPriceData['Cabai Merah'];

  // Use real ML data when available, fall back to synthetic
  const prices30days = mlData.isML && mlData.prices30d.length > 0
    ? mlData.prices30d
    : syntheticData.prices30days;

  const prices12months = mlData.isML && mlData.prices12m.length > 0
    ? mlData.prices12m
    : syntheticData.prices12months;

  const provincesData = mlData.isML && mlData.mapData.length > 0
    ? mlData.mapData
    : (() => {
        const scale = syntheticData.avgPrice / 28500;
        return provincesBase.map((p) => ({ ...p, price: Math.round(p.price * scale) }));
      })();

  const avgPrice = mlData.isML && mlData.latestPrice > 0
    ? mlData.latestPrice
    : syntheticData.avgPrice;

  const change = mlData.isML
    ? mlData.dailyChange
    : syntheticData.change;

  return (
    <>
      <Topbar title="Dashboard" breadcrumb="Ringkasan kondisi pasar" breadcrumbHighlight="hari ini">
        <div className="search-box"><i className="fas fa-search" style={{ color: 'var(--text-muted)' }} /><input type="text" placeholder="Cari komoditas..." /></div>
        <button className="icon-btn" style={{ position: 'relative', width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--bg)', cursor: 'pointer' }}>
          <i className="fas fa-bell" /><span className="dot" />
        </button>
      </Topbar>
      <div className="page-content">
        <div className="stats-grid">
          <StatCard
            icon="fas fa-chart-line"
            iconBg={change >= 0 ? '#d1fae5' : '#fee2e2'}
            iconColor={change >= 0 ? '#059669' : '#dc2626'}
            value={`Rp ${avgPrice.toLocaleString('id-ID')}`}
            label={`Harga Rata-rata ${selectedCommodity}`}
            change={{ value: `${Math.abs(change)}%`, up: change >= 0 }}
          />
          <StatCard icon="fas fa-seedling" iconBg="#dbeafe" iconColor="#2563eb" value="12" label="Komoditas Dipantau" change={{ value: '5.1%', up: true }} />
          <StatCard icon="fas fa-store" iconBg="#fef3c7" iconColor="#d97706" value="8" label="Pengepul Aktif" change={{ value: '2%', up: false }} />
          <StatCard icon="fas fa-bell" iconBg="#fce7f3" iconColor="#db2777" value="4" label="Anomali Harga" change={{ value: '3', up: true }} />
        </div>

        <div className="chart-grid">
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1 }}>
              {mlData.isLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--text-muted)', fontSize: 13 }}>
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: 8 }} /> Memuat data harga...
                </div>
              ) : (
                <PriceChart
                  commodityName={selectedCommodity}
                  prices30days={prices30days}
                  prices12months={prices12months}
                  provincesData={provincesData}
                  showDropdown={true}
                  dropdownOptions={COMMODITIES_LIST}
                  selectedOption={selectedCommodity}
                  onDropdownChange={(val) => setSelectedCommodity(val)}
                />
              )}
            </div>
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 12, paddingTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <span
                className="card-action"
                onClick={() => navigate(ROUTES.PETANI_PASAR, { state: { commodity: selectedCommodity } })}
                style={{ cursor: 'pointer', fontSize: 12 }}
              >
                Lihat Detail Pasar →
              </span>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <h3><i className="fas fa-exclamation-triangle" style={{ color: 'var(--secondary)', marginRight: 8 }} /> Alert Terkini</h3>
              <span className="card-action">Lihat Semua</span>
            </div>
            <div className="alert-list">
              {[
                { type: 'danger', icon: '⚠️', title: 'Anomali Harga Cabai', text: 'Cabai merah naik 12% dalam 3 hari di Jawa Barat', time: '2 jam lalu' },
                { type: 'warning', icon: '📈', title: 'Lonjakan Permintaan', text: 'Permintaan bawang merah naik 40% jelang Ramadan', time: '4 jam lalu' },
                { type: 'info', icon: '🌧️', title: 'Peringatan Cuaca', text: 'Hujan ekstrem diprediksi di Jawa Tengah', time: '6 jam lalu' },
              ].map((a, i) => (
                <div key={i} className={`alert-item ${a.type}`}>
                  <span className="alert-icon">{a.icon}</span>
                  <div className="alert-text"><strong>{a.title}</strong> {a.text}</div>
                  <span className="alert-time">{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <h3><i className="fas fa-table" style={{ marginRight: 8 }} /> Harga Komoditas Hari Ini</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Komoditas</th><th>Harga</th><th>Trend</th><th>Volume</th></tr></thead>
              <tbody>
                {COMMODITIES_LIST.map((name) => {
                  const data = commodityPriceData[name];
                  const isUp = data.change >= 0;
                  const icons: Record<string, string> = {
                    'Cabai Merah': '🌶️', 'Bawang Merah': '🧅', 'Beras Premium': '🌾',
                    'Wortel': '🥕', 'Kentang': '🥔', 'Tomat': '🍅', 'Kubis': '🥬', 'Mangga': '🥭'
                  };
                  return (
                    <tr
                      key={name}
                      style={{ cursor: 'pointer', background: selectedCommodity === name ? 'rgba(5, 150, 105, 0.03)' : 'transparent' }}
                      onClick={() => setSelectedCommodity(name)}
                    >
                      <td><span style={{ marginRight: 6 }}>{icons[name] || '🌿'}</span>{name}</td>
                      <td style={{ fontWeight: 700 }}>Rp {data.avgPrice.toLocaleString('id-ID')}</td>
                      <td className={isUp ? 'price-up' : 'price-down'}>{isUp ? '▲' : '▼'} {Math.abs(data.change)}%</td>
                      <td style={{ color: 'var(--text-muted)' }}>{data.volume}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
