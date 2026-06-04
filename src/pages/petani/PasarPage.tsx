import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { formatPrice } from '../../config/constants';
import { useToast } from '../../hooks/useToast';
import { PriceChart } from '../../components/shared/PriceChart';
import { useCommodityChartData } from '../../hooks/useCommodityPriceData';

const generatePrices30days = (avgPrice: number) => {
  return Array.from({ length: 30 }, (_, i) => ({
    label: `${i + 1} Mei`,
    price: Math.round(avgPrice * 0.9 + Math.sin(i / 2) * (avgPrice * 0.08) + Math.random() * (avgPrice * 0.02))
  }));
};

const generatePrices12months = (avgPrice: number) => {
  const months = ['Jun 24', 'Jul 24', 'Agu 24', 'Sep 24', 'Okt 24', 'Nov 24', 'Des 24', 'Jan 25', 'Feb 25', 'Mar 25', 'Apr 25', 'Mei 25'];
  return months.map((m, idx) => ({
    label: m,
    price: Math.round(avgPrice * (0.85 + idx * 0.015 + Math.sin(idx) * 0.05))
  }));
};

const komoditasData = [
  { id: 1, icon: '🌶️', name: 'Cabai Merah', category: 'Hortikultura', cycle: '75-90 hari', price: 28500, change: 2.4, high: 34200, low: 18500, avg: 27800, volume: '12.450 ton' },
  { id: 2, icon: '🧅', name: 'Bawang Merah', category: 'Hortikultura', cycle: '60-75 hari', price: 18200, change: -1.2, high: 24500, low: 14200, avg: 19600, volume: '8.200 ton' },
  { id: 3, icon: '🌾', name: 'Beras Premium', category: 'Biji-bijian', cycle: '110-130 hari', price: 14500, change: 0.8, high: 16800, low: 12100, avg: 14200, volume: '25.600 ton' },
  { id: 4, icon: '🥕', name: 'Wortel', category: 'Sayuran', cycle: '75-90 hari', price: 12800, change: 3.5, high: 15600, low: 9800, avg: 11800, volume: '5.400 ton' },
  { id: 5, icon: '🥔', name: 'Kentang', category: 'Sayuran', cycle: '90-110 hari', price: 15600, change: -0.5, high: 18900, low: 13200, avg: 15100, volume: '9.800 ton' },
  { id: 6, icon: '🍅', name: 'Tomat', category: 'Hortikultura', cycle: '65-80 hari', price: 11200, change: 5.8, high: 14800, low: 7600, avg: 10200, volume: '7.100 ton' },
  { id: 7, icon: '🥬', name: 'Kubis', category: 'Sayuran', cycle: '70-90 hari', price: 9800, change: 1.1, high: 12400, low: 7200, avg: 8900, volume: '4.300 ton' },
  { id: 8, icon: '🥭', name: 'Mangga', category: 'Buah', cycle: '120-150 hari', price: 22500, change: -2.1, high: 28900, low: 16800, avg: 21400, volume: '3.600 ton' },
];

const provinces = [
  { name: 'Aceh', price: 20800, change: 1.1, demand: 'Sedang', buyers: 5, prediction: 21500 },
  { name: 'Sumatera Utara', price: 22300, change: 0.8, demand: 'Sedang', buyers: 8, prediction: 22800 },
  { name: 'Sumatera Barat', price: 21500, change: 0.2, demand: 'Sedang', buyers: 6, prediction: 22000 },
  { name: 'Riau', price: 24000, change: -1.0, demand: 'Sedang', buyers: 4, prediction: 23500 },
  { name: 'Jambi', price: 19500, change: 0.5, demand: 'Rendah', buyers: 3, prediction: 20000 },
  { name: 'Sumatera Selatan', price: 19800, change: -0.5, demand: 'Sedang', buyers: 6, prediction: 20200 },
  { name: 'Bengkulu', price: 18500, change: 1.2, demand: 'Rendah', buyers: 3, prediction: 19000 },
  { name: 'Lampung', price: 17500, change: 5.2, demand: 'Tinggi', buyers: 7, prediction: 18900 },
  { name: 'Kep. Bangka Belitung', price: 25000, change: 0.1, demand: 'Rendah', buyers: 2, prediction: 25500 },
  { name: 'Kep. Riau', price: 27800, change: 0.4, demand: 'Sedang', buyers: 5, prediction: 28200 },
  { name: 'DKI Jakarta', price: 34000, change: -0.5, demand: 'Sangat Tinggi', buyers: 25, prediction: 33500 },
  { name: 'Jawa Barat', price: 31200, change: -1.2, demand: 'Sangat Tinggi', buyers: 20, prediction: 30500 },
  { name: 'Jawa Tengah', price: 28500, change: 2.4, demand: 'Tinggi', buyers: 18, prediction: 29600 },
  { name: 'DI Yogyakarta', price: 29000, change: 1.8, demand: 'Tinggi', buyers: 12, prediction: 29800 },
  { name: 'Jawa Timur', price: 25800, change: 3.8, demand: 'Tinggi', buyers: 15, prediction: 26800 },
  { name: 'Banten', price: 30000, change: -0.8, demand: 'Tinggi', buyers: 14, prediction: 29500 },
  { name: 'Bali', price: 30200, change: 2.1, demand: 'Tinggi', buyers: 11, prediction: 31000 },
  { name: 'Nusa Tenggara Barat', price: 19200, change: 1.0, demand: 'Sedang', buyers: 5, prediction: 19800 },
  { name: 'Nusa Tenggara Timur', price: 18900, change: -3.2, demand: 'Rendah', buyers: 3, prediction: 18400 },
  { name: 'Kalimantan Barat', price: 23500, change: 0.6, demand: 'Sedang', buyers: 5, prediction: 24000 },
  { name: 'Kalimantan Tengah', price: 24200, change: -0.3, demand: 'Sedang', buyers: 4, prediction: 24500 },
  { name: 'Kalimantan Selatan', price: 22800, change: 1.4, demand: 'Sedang', buyers: 6, prediction: 23200 },
  { name: 'Kalimantan Timur', price: 26700, change: -0.8, demand: 'Rendah', buyers: 4, prediction: 26400 },
  { name: 'Kalimantan Utara', price: 28000, change: 0.0, demand: 'Rendah', buyers: 2, prediction: 28500 },
  { name: 'Sulawesi Utara', price: 23000, change: 0.9, demand: 'Sedang', buyers: 5, prediction: 23600 },
  { name: 'Sulawesi Tengah', price: 22100, change: -1.1, demand: 'Sedang', buyers: 4, prediction: 21800 },
  { name: 'Sulawesi Selatan', price: 24100, change: 1.5, demand: 'Sedang', buyers: 9, prediction: 24800 },
  { name: 'Sulawesi Tenggara', price: 21800, change: 0.4, demand: 'Rendah', buyers: 3, prediction: 22200 },
  { name: 'Gorontalo', price: 20500, change: -0.2, demand: 'Rendah', buyers: 3, prediction: 20800 },
  { name: 'Sulawesi Barat', price: 21000, change: 0.8, demand: 'Rendah', buyers: 2, prediction: 21400 },
  { name: 'Maluku', price: 26000, change: 1.7, demand: 'Sedang', buyers: 4, prediction: 26800 },
  { name: 'Maluku Utara', price: 27500, change: -0.5, demand: 'Rendah', buyers: 3, prediction: 27200 },
  { name: 'Papua', price: 35400, change: 4.5, demand: 'Sedang', buyers: 3, prediction: 36200 },
  { name: 'Papua Barat', price: 33800, change: 2.0, demand: 'Rendah', buyers: 2, prediction: 34500 },
];

const commodityYieldMap: Record<string, number> = {
  'Cabai Merah': 6000,
  'Bawang Merah': 8500,
  'Beras Premium': 5500,
  'Wortel': 12000,
  'Kentang': 14500,
  'Tomat': 13000,
  'Kubis': 11000,
  'Mangga': 7000,
};


const localBuyers: Record<string, { name: string; region: string; rating: number; distance: string }[]> = {
  'Jawa Tengah': [
    { name: 'Pak Slamet (Grosir Sayur)', region: 'Boyolali, Jawa Tengah', rating: 4.9, distance: '3.4 km' },
    { name: 'Budi Santoso (Kolektor Cabai)', region: 'Karanganyar, Jawa Tengah', rating: 4.8, distance: '5.2 km' },
    { name: 'Koperasi Tani Makmur', region: 'Semarang, Jawa Tengah', rating: 4.7, distance: '12.8 km' },
  ],
  'Jawa Barat': [
    { name: 'Asep Saepudin (Horti Prima)', region: 'Lembang, Jawa Barat', rating: 4.9, distance: '2.1 km' },
    { name: 'H. Cecep (Pengepul Sayur)', region: 'Cianjur, Jawa Barat', rating: 4.7, distance: '6.5 km' },
    { name: 'CV. Agro Bandung', region: 'Bandung, Jawa Barat', rating: 4.8, distance: '10.4 km' },
  ],
  'Jawa Timur': [
    { name: 'Cak Ali (Sentra Bawang)', region: 'Nganjuk, Jawa Timur', rating: 4.9, distance: '1.8 km' },
    { name: 'Koperasi Agro Malang', region: 'Batu, Jawa Timur', rating: 4.8, distance: '4.7 km' },
    { name: 'Pak Joko (Beras Nusantara)', region: 'Mojokerto, Jawa Timur', rating: 4.6, distance: '8.3 km' },
  ],
  'Sumatera Utara': [
    { name: 'Sitorus (Sayur Sejahtera)', region: 'Karo, Sumatera Utara', rating: 4.8, distance: '4.2 km' },
    { name: 'Pak Ucok (Beras Deli)', region: 'Deli Serdang, Sumatera Utara', rating: 4.7, distance: '9.0 km' },
  ],
  'Lampung': [
    { name: 'Wayan (Pengepul Lampung)', region: 'Metro, Lampung', rating: 4.9, distance: '3.1 km' },
    { name: 'Koperasi Sinar Tani', region: 'Bandar Lampung, Lampung', rating: 4.7, distance: '11.5 km' },
  ],
};

function getMapColor(price: number, basePrice: number) {
  const ratio = price / basePrice;
  if (ratio < 0.7) return '#22c55e';
  if (ratio < 0.9) return '#84cc16';
  if (ratio < 1.1) return '#eab308';
  if (ratio < 1.3) return '#f97316';
  if (ratio < 1.5) return '#ef4444';
  return '#b91c1c';
}

interface PasarPageProps {
  role?: 'petani' | 'buyer';
}

export default function PasarPage({ role = 'petani' }: PasarPageProps) {
  const location = useLocation();
  const [selectedCommodity, setSelectedCommodity] = useState<typeof komoditasData[0] | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'harga' | 'prediksi' | 'planning'>('harga');
  const [priceMode, setPriceMode] = useState<'actual' | 'prediction'>('actual');
  const [selectedProvince, setSelectedProvince] = useState(provinces[3]);
  const [sortBy, setSortBy] = useState('price-desc');
  const [search, setSearch] = useState('');
  const [timeframe, setTimeframe] = useState(30);

  // ML data hook — uses selected province name as the province parameter
  const mlData = useCommodityChartData(
    selectedCommodity?.name ?? '',
    selectedProvince.name
  );

  // Select commodity from navigation state if available
  useEffect(() => {
    if (location.state && (location.state as Record<string, string>).commodity) {
      const targetName = (location.state as Record<string, string>).commodity;
      const found = komoditasData.find((c) => c.name === targetName);
      if (found) {
        setSelectedCommodity(found);
        setActiveSubTab('harga');
        setSearch('');
      }
    }
  }, [location.state]);

  // States for embedded Farm Planning simulation
  const [planningLandArea, setPlanningLandArea] = useState('0.5');
  const [planningCapital, setPlanningCapital] = useState('5000000');
  const [planningStartDate, setPlanningStartDate] = useState('2025-06-01');
  const [planningLocation, setPlanningLocation] = useState('Jawa Tengah');
  const [planningViewMode, setPlanningViewMode] = useState<'form' | 'loading' | 'results'>('form');
  const [planningLoadingText, setPlanningLoadingText] = useState('Menganalisis kecocokan tanah...');

  const { showToast } = useToast();

  const loadingHints = [
    'Menganalisis kecocokan unsur hara tanah...',
    'Menarik data prakiraan curah hujan BMKG...',
    'Memproses prediksi tren harga pasar AI...',
    'Mencocokkan pengepul & driver terdekat...',
  ];

  // Reset planning state when commodity changes
  useEffect(() => {
    setPlanningViewMode('form');
  }, [selectedCommodity]);

  // Loading text rotation simulation
  useEffect(() => {
    if (planningViewMode !== 'loading') return;

    let hintIdx = 0;
    const interval = setInterval(() => {
      hintIdx = (hintIdx + 1) % loadingHints.length;
      setPlanningLoadingText(loadingHints[hintIdx]);
    }, 450);

    const timer = setTimeout(() => {
      setPlanningViewMode('results');
      showToast('Simulasi tanam berhasil disusun!', 'success');
    }, 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [planningViewMode]);

  // Resolve chart data: prefer ML data, fall back to synthetic
  const chartPrices30days = mlData.isML && mlData.prices30d.length > 0
    ? mlData.prices30d
    : generatePrices30days(selectedCommodity?.price ?? 28500);

  const chartPrices12months = mlData.isML && mlData.prices12m.length > 0
    ? mlData.prices12m
    : generatePrices12months(selectedCommodity?.price ?? 28500);

  // For province map: prefer ML map data, fall back to scaled synthetic
  const getScaledPrice = (p: typeof provinces[0]) => {
    if (!selectedCommodity) return p.price;
    const scale = selectedCommodity.price / 28500;
    return Math.round((priceMode === 'prediction' ? p.prediction : p.price) * scale);
  };

  const chartProvincesData = mlData.isML && mlData.mapData.length > 0
    ? mlData.mapData
    : provinces.map((p) => ({
        name: p.name,
        price: getScaledPrice(p),
        change: p.change,
        demand: p.demand,
        buyers: p.buyers,
      }));

  // Selected province for PriceChart: find in ML data or fall back
  const chartSelectedProvince = mlData.isML && mlData.mapData.length > 0
    ? (mlData.mapData.find(p => p.name === selectedProvince.name) ?? mlData.mapData[0])
    : {
        name: selectedProvince.name,
        price: getScaledPrice(selectedProvince),
        change: selectedProvince.change,
        demand: selectedProvince.demand,
        buyers: selectedProvince.buyers,
      };

  const getSortedProvinces = () => {
    const items = chartProvincesData.map(p => ({ ...p, scaledPrice: p.price }));
    const filtered = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    switch (sortBy) {
      case 'price-desc': return filtered.sort((a, b) => b.scaledPrice - a.scaledPrice);
      case 'price-asc': return filtered.sort((a, b) => a.scaledPrice - b.scaledPrice);
      case 'name': return filtered.sort((a, b) => a.name.localeCompare(b.name));
      case 'change': return filtered.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
      default: return filtered;
    }
  };

  const filteredCommodities = komoditasData.filter((k) =>
    k.name.toLowerCase().includes(search.toLowerCase())
  );

  // Dynamic calculations for embedded Farm Planning simulation
  const planningLandAreaNum = parseFloat(planningLandArea) || 0.5;
  const planningCapitalNum = parseFloat(planningCapital.replace(/[^0-9]/g, '')) || 5000000;
  const planningBaseYield = selectedCommodity ? (commodityYieldMap[selectedCommodity.name] || 6000) : 6000;
  const estimatedPlanningYield = Math.round(planningBaseYield * planningLandAreaNum);
  const planningBasePrice = selectedCommodity ? selectedCommodity.price : 28500;
  const planningGrossIncome = estimatedPlanningYield * planningBasePrice;
  const planningNetProfit = planningGrossIncome - planningCapitalNum;
  const planningRoi = planningCapitalNum > 0 ? Math.round((planningNetProfit / planningCapitalNum) * 100) : 0;
  const planningBuyers = localBuyers[planningLocation] || localBuyers['Jawa Tengah'];

  // Build prediction cards: use real ML forecasts if available, otherwise hardcoded
  const forecastCards = (() => {
    if (mlData.isML && mlData.forecasts) {
      const f = mlData.forecasts;
      const fmtPct = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
      const fmtLabel = (v: number) => v >= 0 ? 'naik' : 'turun';
      return [
        {
          label: '1 Bulan', bg: f.change1m >= 0 ? '#f0fdf4' : '#fef2f2',
          border: f.change1m >= 0 ? '#86efac' : '#fca5a5',
          color: f.change1m >= 0 ? '#059669' : '#dc2626',
          price: f.forecast1m,
          pctText: fmtPct(f.change1m),
          pctLabel: fmtLabel(f.change1m),
        },
        {
          label: '3 Bulan', bg: '#fffbeb', border: '#fcd34d', color: '#d97706',
          price: f.forecast3m,
          pctText: fmtPct(f.change3m),
          pctLabel: fmtLabel(f.change3m),
        },
        {
          label: '6 Bulan', bg: f.change6m >= 0 ? '#f0fdf4' : '#fef2f2',
          border: f.change6m >= 0 ? '#86efac' : '#fca5a5',
          color: f.change6m >= 0 ? '#059669' : '#dc2626',
          price: f.forecast6m,
          pctText: fmtPct(f.change6m),
          pctLabel: fmtLabel(f.change6m),
        },
      ];
    }
    // Hardcoded fallback for non-ML commodities
    const base = selectedCommodity?.price ?? 28500;
    return [
      { label: 'Best Case', bg: '#f0fdf4', border: '#86efac', color: '#059669', price: Math.round(base * 1.135), pctText: '+13.5%', pctLabel: 'naik' },
      { label: 'Most Likely', bg: '#fffbeb', border: '#fcd34d', color: '#d97706', price: Math.round(base * 1.045), pctText: '+4.5%', pctLabel: 'stabil' },
      { label: 'Worst Case', bg: '#fef2f2', border: '#fca5a5', color: '#dc2626', price: Math.round(base * 0.915), pctText: '-8.5%', pctLabel: 'turun' },
    ];
  })();

  return (
    <>
      <Topbar
        title={selectedCommodity ? `Pasar: ${selectedCommodity.name}` : 'Pasar Komoditas'}
        breadcrumb={selectedCommodity ? `Detail & Prediksi · ${selectedCommodity.name}` : 'Harga Pasar & Prediksi Komoditas'}
      >
        <div className="search-box">
          <i className="fas fa-search" style={{ color: 'var(--text-muted)', fontSize: 13 }} />
          <input
            type="text"
            placeholder={selectedCommodity && activeSubTab === 'harga' ? 'Cari provinsi...' : 'Cari komoditas...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="icon-btn" style={{ position: 'relative', width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--bg)', cursor: 'pointer' }}>
          <i className="fas fa-bell" />
          <span className="dot" />
        </button>
      </Topbar>

      <div className="page-content">
        {!selectedCommodity ? (
          /* ================= SCREEN 1: LIST OF COMMODITIES ================= */
          <div className="fade-in">
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 4px', color: 'var(--text)' }}>Daftar Komoditas Utama</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>Pilih komoditas untuk melihat detail pergerakan harga dan hasil prediksi AI.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {filteredCommodities.map((k) => {
                const isUp = k.change >= 0;
                const trendIcon = isUp ? '▲' : '▼';
                const trendClass = isUp ? 'price-up' : 'price-down';
                return (
                  <div
                    key={k.id}
                    onClick={() => {
                      setSelectedCommodity(k);
                      setActiveSubTab('harga');
                      setSearch('');
                    }}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      padding: 16,
                      cursor: 'pointer',
                      transition: 'all .2s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                    }}
                    className="commodity-card-hover"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(5, 150, 105, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                        {k.icon}
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', background: 'var(--bg)', padding: '2px 8px', borderRadius: 4 }}>
                        {k.category}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 2 }}>{k.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(k.price)}</span>
                      <span className={trendClass} style={{ fontSize: 11, fontWeight: 700 }}>
                        {trendIcon} {Math.abs(k.change)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCommodities.length === 0 && (
              <div className="card" style={{ padding: 48, textAlign: 'center', marginTop: 12 }}>
                <i className="fas fa-search" style={{ fontSize: 36, color: 'var(--text-muted)', marginBottom: 12 }} />
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>Komoditas tidak ditemukan</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Coba cari dengan kata kunci lain.</div>
              </div>
            )}
          </div>
        ) : (
          /* ================= SCREEN 2: COMMODITY DETAILS (SUB-TABS FLOW) ================= */
          <div className="slide-up">
            {/* Back Button */}
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedCommodity(null)}
              style={{ marginBottom: 12, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}
            >
              <i className="fas fa-arrow-left" /> Kembali ke Daftar Komoditas
            </button>

            {/* Commodity Banner Header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: 16,
              background: 'var(--bg-card)', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', marginBottom: 16
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 12,
                background: 'rgba(5, 150, 105, 0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32
              }}>
                {selectedCommodity.icon}
              </div>
              <div style={{ flex: 1 }}>
                <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: 'var(--text)' }}>{selectedCommodity.name}</h1>
                <div style={{ display: 'flex', gap: 12, marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                  <span><i className="fas fa-tag" style={{ marginRight: 4 }} /> {selectedCommodity.category}</span>
                  <span><i className="fas fa-history" style={{ marginRight: 4 }} /> Siklus: {selectedCommodity.cycle}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
                  {formatPrice(mlData.isML && mlData.latestPrice > 0 ? mlData.latestPrice : selectedCommodity.price)}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: (mlData.isML ? mlData.dailyChange : selectedCommodity.change) >= 0 ? 'var(--primary)' : 'var(--danger)' }}>
                  {(mlData.isML ? mlData.dailyChange : selectedCommodity.change) >= 0 ? '▲' : '▼'} {Math.abs(mlData.isML ? mlData.dailyChange : selectedCommodity.change).toFixed(1)}% (Hari ini)
                </div>
              </div>
            </div>

            {/* Sub-tab Selection Header */}
            <div style={{
              display: 'flex', background: 'var(--bg)', borderRadius: 'var(--radius-sm)',
              padding: 3, marginBottom: 16, border: '1px solid var(--border)'
            }}>
              <button
                onClick={() => { setActiveSubTab('harga'); setSearch(''); }}
                style={{
                  flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 6,
                  fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                  background: activeSubTab === 'harga' ? '#fff' : 'transparent',
                  color: activeSubTab === 'harga' ? 'var(--primary)' : 'var(--text-muted)',
                  fontFamily: 'var(--font)', transition: 'all .2s ease',
                  boxShadow: activeSubTab === 'harga' ? '0 1px 3px rgba(0,0,0,.08)' : 'none'
                }}
              >
                <i className="fas fa-map-marked-alt" style={{ marginRight: 6 }} /> Harga Pasar
              </button>
              <button
                onClick={() => { setActiveSubTab('prediksi'); setSearch(''); }}
                style={{
                  flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 6,
                  fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                  background: activeSubTab === 'prediksi' ? '#fff' : 'transparent',
                  color: activeSubTab === 'prediksi' ? 'var(--primary)' : 'var(--text-muted)',
                  fontFamily: 'var(--font)', transition: 'all .2s ease',
                  boxShadow: activeSubTab === 'prediksi' ? '0 1px 3px rgba(0,0,0,.08)' : 'none'
                }}
              >
                <i className="fas fa-brain" style={{ marginRight: 6 }} /> Prediksi AI
              </button>
              {role === 'petani' && (
                <button
                  onClick={() => { setActiveSubTab('planning'); setSearch(''); }}
                  style={{
                    flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 6,
                    fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                    background: activeSubTab === 'planning' ? '#fff' : 'transparent',
                    color: activeSubTab === 'planning' ? 'var(--primary)' : 'var(--text-muted)',
                    fontFamily: 'var(--font)', transition: 'all .2s ease',
                    boxShadow: activeSubTab === 'planning' ? '0 1px 3px rgba(0,0,0,.08)' : 'none'
                  }}
                >
                  <i className="fas fa-seedling" style={{ marginRight: 6 }} /> Simulasi Tanam
                </button>
              )}
            </div>

            {/* ================= SUB-TAB 1: HARGA PASAR ================= */}
            {activeSubTab === 'harga' && (
              <div className="fade-in">
                <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}><i className="fas fa-sync-alt" /> Update: 06.00 WIB</span>
                </div>

                <div className="card" style={{ padding: 16, marginBottom: 16 }}>
                  {mlData.isLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--text-muted)', fontSize: 13 }}>
                      <i className="fas fa-spinner fa-spin" style={{ marginRight: 8 }} /> Memuat data harga...
                    </div>
                  ) : (
                    <PriceChart
                      commodityName={selectedCommodity.name}
                      prices30days={chartPrices30days}
                      prices12months={chartPrices12months}
                      provincesData={chartProvincesData}
                      selectedProvince={chartSelectedProvince}
                      onSelectProvince={(prov) => {
                        const found = provinces.find((p) => p.name === prov.name);
                        if (found) setSelectedProvince(found);
                      }}
                    />
                  )}
                </div>

                {/* Table of Provinces */}
                <div className="card" style={{ padding: 12 }}>
                  <div className="card-header" style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700, margin: 0 }}><i className="fas fa-list" style={{ marginRight: 6 }} /> Daftar Harga Wilayah</h3>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4, fontSize: 11, fontFamily: 'var(--font)', background: '#fff' }}
                    >
                      <option value="price-desc">Harga Tertinggi</option>
                      <option value="price-asc">Harga Terendah</option>
                      <option value="name">Nama A-Z</option>
                      <option value="change">Perubahan %</option>
                    </select>
                  </div>

                  <div style={{ overflowY: 'auto', maxHeight: 240, margin: '0 -12px' }}>
                    <table style={{ tableLayout: 'fixed', width: '100%', borderCollapse: 'collapse' }}>
                      <colgroup>
                        <col style={{ width: '45%' }} />
                        <col style={{ width: '30%' }} />
                        <col style={{ width: '25%' }} />
                      </colgroup>
                      <thead>
                        <tr>
                          <th style={{ padding: '8px 12px', fontSize: 10, color: 'var(--text-muted)', textAlign: 'left' }}>Provinsi</th>
                          <th style={{ padding: '8px 12px', fontSize: 10, color: 'var(--text-muted)', textAlign: 'left' }}>Harga/Kg</th>
                          <th style={{ padding: '8px 12px', fontSize: 10, color: 'var(--text-muted)', textAlign: 'left' }}>Trend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getSortedProvinces().map((p) => {
                          const isUp = p.change >= 0;
                          const trendIcon = isUp ? '▲' : '▼';
                          const trendClass = isUp ? 'price-up' : 'price-down';
                          const relativeColor = getMapColor(p.scaledPrice, selectedCommodity.price);
                          return (
                            <tr
                              key={p.name}
                              style={{ cursor: 'pointer', background: selectedProvince.name === p.name ? 'rgba(5, 150, 105, 0.03)' : 'transparent' }}
                              onClick={() => {
                                const found = provinces.find(pr => pr.name === p.name);
                                if (found) setSelectedProvince(found);
                              }}
                              className="table-row-hover"
                            >
                              <td style={{ padding: '8px 12px', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: relativeColor, marginRight: 8 }} />
                                {p.name}
                              </td>
                              <td style={{ padding: '8px 12px', fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
                                {formatPrice(p.scaledPrice)}
                              </td>
                              <td className={trendClass} style={{ padding: '8px 12px', fontSize: 11, fontWeight: 600 }}>
                                {trendIcon} {Math.abs(p.change).toFixed(1)}%
                              </td>
                            </tr>
                          );
                        })}
                        {getSortedProvinces().length === 0 && (
                          <tr>
                            <td colSpan={3} style={{ textAlign: 'center', padding: 24, fontSize: 12, color: 'var(--text-muted)' }}>
                              Wilayah tidak ditemukan.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ================= SUB-TAB 2: PREDIKSI AI ================= */}
            {activeSubTab === 'prediksi' && (
              <div className="fade-in">
                {/* Timeframe selector */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Timeframe Prediksi:</span>
                  <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                    {[30, 60, 90].map((d) => (
                      <button
                        key={d}
                        className={`btn btn-sm ${timeframe === d ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setTimeframe(d)}
                        style={{ padding: '4px 10px', fontSize: 11 }}
                      >
                        {d} Hari
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prediction Cards — real ML data for ML commodities, hardcoded for others */}
                {mlData.isLoading ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 80, color: 'var(--text-muted)', fontSize: 13 }}>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: 8 }} /> Memuat prediksi...
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                    {forecastCards.map((card) => (
                      <div key={card.label} style={{ padding: 12, borderRadius: 'var(--radius)', textAlign: 'center', background: card.bg, border: `1px solid ${card.border}` }}>
                        <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 2, color: card.color }}>{card.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: card.color }}>{formatPrice(card.price)}</div>
                        <div style={{ fontSize: 8, color: 'var(--text-muted)', marginTop: 2 }}>{card.pctText} {card.pctLabel}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Prediction Chart Placeholder */}
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-header" style={{ marginBottom: 12 }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700 }}>Proyeksi Tren Harga</h3>
                    <div style={{ display: 'flex', gap: 10, fontSize: 10 }}>
                      <span><span style={{ display: 'inline-block', width: 10, height: 3, background: '#059669', verticalAlign: 'middle', marginRight: 3 }} /> Historis</span>
                      <span><span style={{ display: 'inline-block', width: 10, height: 3, borderTop: '2px dashed #f59e0b', verticalAlign: 'middle', marginRight: 3 }} /> Prediksi AI</span>
                    </div>
                  </div>
                  <div style={{
                    width: '100%', height: 200, background: 'var(--bg)', borderRadius: 8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 32
                  }}>
                    📈
                  </div>
                </div>

                {/* Model Info Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                  {[
                    { icon: '🎯', label: 'Akurasi Model', value: mlData.isML ? '< 25% MAPE' : '< 8%', sub: mlData.isML ? 'LightGBM' : 'MAE 30 hari' },
                    { icon: '🧠', label: 'Model Utama', value: mlData.isML ? 'LightGBM' : 'Ensemble', sub: mlData.isML ? 'Gradient Boosting' : 'LSTM + XGBoost' },
                    { icon: '📡', label: 'Data Source', value: mlData.isML ? 'PIHPS' : '7 Sumber', sub: mlData.isML ? '34 Provinsi' : 'BPS, BMKG, Pasar' }
                  ].map((m, index) => (
                    <div key={index} className="card" style={{ padding: 10, textAlign: 'center' }}>
                      <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2 }}>{m.label}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>{m.value}</div>
                      <div style={{ fontSize: 8, color: 'var(--text-muted)' }}>{m.sub}</div>
                    </div>
                  ))}
                </div>

                {/* Upcoming Events */}
                <div className="card">
                  <div className="card-header" style={{ marginBottom: 10 }}>
                    <h3 style={{ fontSize: 12, fontWeight: 700 }}><i className="fas fa-calendar-alt" style={{ color: 'var(--secondary)', marginRight: 6 }} /> Event Pasar Mendatang</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { color: '#f59e0b', title: 'Ramadan & Idul Fitri', desc: 'Lonjakan permintaan rumah tangga & restoran (+35%)' },
                      { color: '#22c55e', title: 'Estimasi Panen Raya Regional', desc: 'Suplai melimpah di Jawa Tengah & Jawa Timur' },
                      { color: '#ef4444', title: 'Anomali Cuaca Basah (La Nina)', desc: 'Risiko curah hujan tinggi memicu gagal panen lokal' }
                    ].map((e, index) => (
                      <div key={index} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 3, height: 28, borderRadius: 2, background: e.color, flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text)' }}>{e.title}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{e.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= SUB-TAB 3: SIMULASI TANAM (FARM PLANNING) ================= */}
            {activeSubTab === 'planning' && role === 'petani' && (
              <div className="fade-in">
                {planningViewMode === 'form' && (
                  <div className="card fade-in" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(5, 150, 105, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontSize: 18 }}>
                        <i className="fas fa-seedling" />
                      </div>
                      <div>
                        <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text)' }}>Simulasi Rencana Tanam</h3>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Mulai proyeksi hasil panen & keuntungan untuk komoditas <strong>{selectedCommodity.name}</strong>.</div>
                      </div>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); setPlanningViewMode('loading'); }}>
                      <div className="form-group" style={{ marginBottom: 12 }}>
                        <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Komoditas</label>
                        <input type="text" value={selectedCommodity.name} disabled style={{ width: '100%', height: 38, background: 'var(--bg)', color: 'var(--text-muted)', cursor: 'not-allowed' }} />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                        <div className="form-group">
                          <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Luas Lahan (Hektar)</label>
                          <input type="number" value={planningLandArea} onChange={(e) => setPlanningLandArea(e.target.value)} step="0.1" required style={{ height: 38 }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Estimasi Modal (Rp)</label>
                          <input type="number" value={planningCapital} onChange={(e) => setPlanningCapital(e.target.value)} required style={{ height: 38 }} />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                        <div className="form-group">
                          <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Mulai Tanam</label>
                          <input type="date" value={planningStartDate} onChange={(e) => setPlanningStartDate(e.target.value)} required style={{ height: 38 }} />
                        </div>
                        <div className="form-group">
                          <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Lokasi Lahan</label>
                          <select value={planningLocation} onChange={(e) => setPlanningLocation(e.target.value)} style={{ width: '100%', height: 38 }}>
                            <option>Jawa Tengah</option>
                            <option>Jawa Barat</option>
                            <option>Jawa Timur</option>
                            <option>Sumatera Utara</option>
                            <option>Lampung</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn btn-primary btn-md"
                        style={{ width: '100%', justifyContent: 'center', padding: '10px 0', borderRadius: 6, fontSize: 12, fontWeight: 700 }}
                      >
                        <i className="fas fa-calculator" style={{ marginRight: 6 }} /> Jalankan Simulasi Rencana Tanam
                      </button>
                    </form>
                  </div>
                )}

                {planningViewMode === 'loading' && (
                  <div className="card fade-in" style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: 60, height: 60, marginBottom: 16 }}>
                      <div style={{ width: 60, height: 60, borderRadius: '50%', border: '3px solid rgba(5,150,105,0.1)', borderTopColor: 'var(--primary)', animation: 'spin 1s infinite linear' }} />
                      <i className="fas fa-brain" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: 20, color: 'var(--primary)' }} />
                    </div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 6px', color: 'var(--text)' }}>AI Menganalisis Data Rencana</h4>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', minHeight: 18 }}>{planningLoadingText}</div>
                  </div>
                )}

                {planningViewMode === 'results' && (
                  <div className="animated-results-card fade-in" style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(5, 150, 105, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>
                          <i className="fas fa-check" />
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text)' }}>Hasil Simulasi Terbentuk</span>
                      </div>
                      <button
                        onClick={() => setPlanningViewMode('form')}
                        className="btn btn-outline btn-xs"
                        style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}
                      >
                        <i className="fas fa-undo" /> Ulangi
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 16 }}>
                      <div style={{ background: '#f0fdf4', padding: 10, borderRadius: 8, border: '1px solid #d1fae5' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: '#047857', textTransform: 'uppercase', marginBottom: 2 }}>Estimasi Hasil Panen</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#065f46' }}>{estimatedPlanningYield.toLocaleString('id-ID')} kg</div>
                      </div>
                      <div style={{ background: '#eff6ff', padding: 10, borderRadius: 8, border: '1px solid #dbeafe' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', marginBottom: 2 }}>Proyeksi ROI</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#1e40af' }}>{planningRoi >= 0 ? `+${planningRoi}%` : `${planningRoi}%`}</div>
                      </div>
                      <div style={{ background: 'var(--bg)', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Total Modal</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>{formatPrice(planningCapitalNum)}</div>
                      </div>
                      <div style={{ background: '#fffbeb', padding: 10, borderRadius: 8, border: '1px solid #fef3c7' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: '#b45309', textTransform: 'uppercase', marginBottom: 2 }}>Pendapatan Kotor</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: '#92400e' }}>{formatPrice(planningGrossIncome)}</div>
                      </div>
                    </div>

                    <div className="card" style={{ padding: 12, marginBottom: 16 }}>
                      <h4 style={{ fontSize: 11, fontWeight: 700, margin: '0 0 10px', color: 'var(--text)' }}>Roadmap Siklus Tanam</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, position: 'relative', paddingLeft: 12 }}>
                        <div style={{ position: 'absolute', left: 3, top: 6, bottom: 6, width: 2, background: 'var(--border)' }} />
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: -12, top: 3, width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />
                          <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--text)' }}>Bulan 1: Awal & Vegetatif</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>Persiapan lahan & penanaman awal {selectedCommodity.name} pada {planningStartDate}.</div>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: -12, top: 3, width: 6, height: 6, borderRadius: '50%', background: '#ca8a04' }} />
                          <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--text)' }}>Bulan 2: Pembungaan & Pemupukan</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>Pemberian nutrisi buah, pemantauan hama intensif.</div>
                        </div>
                        <div style={{ position: 'relative' }}>
                          <span style={{ position: 'absolute', left: -12, top: 3, width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)' }} />
                          <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--text)' }}>Bulan 3: Panen & Distribusi</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>Pemanenan saat matang optimal dan pengiriman ke pasar.</div>
                        </div>
                      </div>
                    </div>

                    <div className="card" style={{ padding: 12 }}>
                      <h4 style={{ fontSize: 11, fontWeight: 700, margin: '0 0 8px', color: 'var(--text)' }}>Pengepul {selectedCommodity.name} Terdekat</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {planningBuyers.map((b, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--bg)', borderRadius: 6, border: '1px solid var(--border)' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--text)' }}>{b.name}</div>
                              <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 1 }}>{b.region} ({b.distance})</div>
                            </div>
                            <button
                              onClick={() => showToast(`Menghubungi ${b.name.split(' ')[0]}...`, 'success')}
                              style={{ border: 'none', background: 'var(--primary)', color: '#fff', borderRadius: 4, padding: '4px 10px', fontSize: 9, fontWeight: 600, cursor: 'pointer' }}
                            >
                              Hubungi
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
