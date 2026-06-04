import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useToast } from '../../hooks/useToast';
import { formatPrice } from '../../config/constants';

const commodityPriceMap: Record<string, number> = {
  'Cabai Merah': 28500,
  'Bawang Merah': 18200,
  'Beras Premium': 14500,
  'Wortel': 12800,
  'Kentang': 15600,
  'Tomat': 11200,
};

const commodityYieldMap: Record<string, number> = {
  'Cabai Merah': 6000,   // kg yield per hectare
  'Bawang Merah': 8500,
  'Beras Premium': 5500,
  'Wortel': 12000,
  'Kentang': 14500,
  'Tomat': 13000,
};

const commodityCycleMap: Record<string, string> = {
  'Cabai Merah': '75 - 90 Hari',
  'Bawang Merah': '60 - 75 Hari',
  'Beras Premium': '110 - 130 Hari',
  'Wortel': '75 - 90 Hari',
  'Kentang': '90 - 110 Hari',
  'Tomat': '65 - 80 Hari',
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

const animStyle = `
  @keyframes resultBorderPulse {
    0% {
      border-color: rgba(5, 150, 105, 0.3);
      box-shadow: 0 4px 18px rgba(5, 150, 105, 0.04), 0 0 0 1px rgba(5, 150, 105, 0.1);
    }
    50% {
      border-color: rgba(5, 150, 105, 0.95);
      box-shadow: 0 12px 30px rgba(5, 150, 105, 0.16), 0 0 0 4px rgba(5, 150, 105, 0.25);
    }
    100% {
      border-color: rgba(5, 150, 105, 0.3);
      box-shadow: 0 4px 18px rgba(5, 150, 105, 0.04), 0 0 0 1px rgba(5, 150, 105, 0.1);
    }
  }
  .animated-results-card {
    border: 2px solid rgba(5, 150, 105, 0.3);
    animation: resultBorderPulse 2.5s infinite ease-in-out;
  }
`;

export default function FarmPlanningPage() {
  const [commodity, setCommodity] = useState('Cabai Merah');
  const [landArea, setLandArea] = useState('0.5');
  const [capital, setCapital] = useState('5000000');
  const [startDate, setStartDate] = useState('2025-06-01');
  const [location, setLocation] = useState('Jawa Tengah');
  
  const [viewMode, setViewMode] = useState<'form' | 'loading' | 'results'>('form');
  const [loadingText, setLoadingText] = useState('Menganalisis kecocokan tanah...');
  const { showToast } = useToast();

  const loadingHints = [
    'Menganalisis kecocokan unsur hara tanah...',
    'Menarik data prakiraan curah hujan BMKG...',
    'Memproses prediksi tren harga pasar AI...',
    'Mencocokkan pengepul & driver terdekat...',
  ];

  useEffect(() => {
    if (viewMode !== 'loading') return;
    
    let hintIdx = 0;
    const interval = setInterval(() => {
      hintIdx = (hintIdx + 1) % loadingHints.length;
      setLoadingText(loadingHints[hintIdx]);
    }, 450);

    const timer = setTimeout(() => {
      setViewMode('results');
      showToast('Simulasi rencana tanam berhasil disusun!', 'success');
    }, 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [viewMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setViewMode('loading');
  };

  // Perform dynamic calculations based on user input
  const landAreaNum = parseFloat(landArea) || 0.5;
  const capitalNum = parseFloat(capital.replace(/[^0-9]/g, '')) || 5000000;
  
  const baseYield = commodityYieldMap[commodity] || 6000;
  const estimatedYield = Math.round(baseYield * landAreaNum);
  
  const basePrice = commodityPriceMap[commodity] || 28500;
  const grossIncome = estimatedYield * basePrice;
  const netProfit = grossIncome - capitalNum;
  const roi = capitalNum > 0 ? Math.round((netProfit / capitalNum) * 100) : 0;

  const buyers = localBuyers[location] || localBuyers['Jawa Tengah'];

  return (
    <>
      <style>{animStyle}</style>
      <Topbar title="Rencana Tanam AI" breadcrumb="Farm Planning" breadcrumbHighlight="Simulator Tanam" />
      
      <div className="page-content" style={{ display: 'flex', justifyContent: 'center' }}>
        
        {/* ================= STAGE 1: THE INPUT FORM ================= */}
        {viewMode === 'form' && (
          <div className="card fade-in" style={{ maxWidth: 640, width: '100%', padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(5, 150, 105, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontSize: 20 }}>
                <i className="fas fa-seedling" />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: 'var(--text)' }}>Rencana Tanam Baru</h3>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Masukkan detail lahan Anda untuk memulai simulasi AI.</div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Komoditas</label>
                <select value={commodity} onChange={(e) => setCommodity(e.target.value)} style={{ width: '100%', height: 42 }}>
                  <option>Cabai Merah</option>
                  <option>Bawang Merah</option>
                  <option>Beras Premium</option>
                  <option>Wortel</option>
                  <option>Kentang</option>
                  <option>Tomat</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div className="form-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Luas Lahan (Hektar)</label>
                  <input type="number" value={landArea} onChange={(e) => setLandArea(e.target.value)} step="0.1" required style={{ height: 42 }} />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Estimasi Modal (Rp)</label>
                  <input type="number" value={capital} onChange={(e) => setCapital(e.target.value)} required style={{ height: 42 }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
                <div className="form-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Tanggal Mulai Tanam</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required style={{ height: 42 }} />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Lokasi Lahan</label>
                  <select value={location} onChange={(e) => setLocation(e.target.value)} style={{ width: '100%', height: 42 }}>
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
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', padding: '12px 0', borderRadius: 8, fontSize: 14, fontWeight: 700 }}
              >
                <i className="fas fa-calculator" style={{ marginRight: 8 }} /> Jalankan Simulasi Rencana Tanam
              </button>
            </form>
          </div>
        )}

        {/* ================= STAGE 2: LOADING SCREEN ================= */}
        {viewMode === 'loading' && (
          <div className="card fade-in" style={{ maxWidth: 500, width: '100%', padding: 48, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 80, height: 80, marginBottom: 24 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', border: '4px solid rgba(5,150,105,0.1)', borderTopColor: 'var(--primary)', animation: 'spin 1s infinite linear' }} />
              <i className="fas fa-brain" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: 28, color: 'var(--primary)' }} />
            </div>
            
            <h4 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px', color: 'var(--text)' }}>AI Sedang Menyusun Rencana</h4>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', minHeight: 20, transition: 'all 0.3s' }}>
              {loadingText}
            </div>
          </div>
        )}

        {/* ================= STAGE 3: THE DETAILED RESULTS ================= */}
        {viewMode === 'results' && (
          <div className="animated-results-card fade-in" style={{ maxWidth: 720, width: '100%', background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: 24 }}>
            
            {/* Header Success Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(5, 150, 105, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontSize: 14 }}>
                  <i className="fas fa-check" />
                </span>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: 'var(--text)' }}>Simulasi Berhasil Terbentuk</h3>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    Komoditas: <strong>{commodity}</strong> ({commodityCycleMap[commodity]}) · Lokasi: <strong>{location}</strong>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setViewMode('form')}
                className="btn btn-outline btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}
              >
                <i className="fas fa-undo" /> Rencanakan Ulang
              </button>
            </div>

            {/* Financial Dashboard Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
              <div style={{ background: '#f0fdf4', padding: 14, borderRadius: 10, border: '1px solid #d1fae5' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#047857', textTransform: 'uppercase', marginBottom: 4 }}>Estimasi Hasil Panen</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#065f46' }}>{estimatedYield.toLocaleString('id-ID')} kg</div>
                <div style={{ fontSize: 10, color: '#047857', marginTop: 2 }}>Rata-rata {baseYield} kg / Hektar</div>
              </div>
              <div style={{ background: '#eff6ff', padding: 14, borderRadius: 10, border: '1px solid #dbeafe' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', marginBottom: 4 }}>Proyeksi ROI</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#1e40af' }}>{roi >= 0 ? `+${roi}%` : `${roi}%`}</div>
                <div style={{ fontSize: 10, color: '#1d4ed8', marginTop: 2 }}>Net Margin: {roi >= 0 ? 'Menguntungkan' : 'Merugi'}</div>
              </div>
              <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Total Modal Investasi</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{formatPrice(capitalNum)}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Untuk lahan {landAreaNum} hektar</div>
              </div>
              <div style={{ background: '#fffbeb', padding: 14, borderRadius: 10, border: '1px solid #fef3c7' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#b45309', textTransform: 'uppercase', marginBottom: 4 }}>Pendapatan Kotor</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#92400e' }}>{formatPrice(grossIncome)}</div>
                <div style={{ fontSize: 10, color: '#b45309', marginTop: 2 }}>Harga jual rata-rata {formatPrice(basePrice)}/kg</div>
              </div>
            </div>

            {/* Prediction details */}
            <div className="card" style={{ padding: 14, marginBottom: 20 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, margin: '0 0 10px', color: 'var(--text)' }}>Prediksi Harga Jual saat Panen ({commodity})</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div style={{ padding: 8, background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 9, color: '#047857', fontWeight: 600 }}>Optimis (Best)</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#047857', marginTop: 2 }}>{formatPrice(Math.round(basePrice * 1.13))}</div>
                </div>
                <div style={{ padding: 8, background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 9, color: '#b45309', fontWeight: 600 }}>Normal (Likely)</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#b45309', marginTop: 2 }}>{formatPrice(Math.round(basePrice * 1.045))}</div>
                </div>
                <div style={{ padding: 8, background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 9, color: '#b91c1c', fontWeight: 600 }}>Pesimis (Worst)</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#b91c1c', marginTop: 2 }}>{formatPrice(Math.round(basePrice * 0.915))}</div>
                </div>
              </div>
            </div>

            {/* Farm Milestone Timeline */}
            <div className="card" style={{ padding: 14, marginBottom: 20 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, margin: '0 0 14px', color: 'var(--text)' }}>Roadmap & Kalender Tanam Rencana</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative', paddingLeft: 16 }}>
                {/* Vertical Connector Line */}
                <div style={{ position: 'absolute', left: 4, top: 8, bottom: 8, width: 2, background: 'var(--border)' }} />

                {/* Step 1 */}
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: -16, top: 3, width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 0 3px rgba(5,150,105,0.15)' }} />
                  <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text)' }}>Fase Awal & Vegetatif (Bulan 1)</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Persiapan tanah gembur, pemupukan dasar organik nitrogen, dan penanaman bibit unggul pada tanggal {startDate}.</div>
                </div>

                {/* Step 2 */}
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: -16, top: 3, width: 8, height: 8, borderRadius: '50%', background: '#ca8a04', boxShadow: '0 0 0 3px rgba(202,138,4,0.15)' }} />
                  <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text)' }}>Fase Generatif & Pembuangan (Bulan 2)</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Pemberian pupuk kalium/fosfat tinggi, pengawasan kelembapan mikro, serta mitigasi hama tanaman secara preventif.</div>
                </div>

                {/* Step 3 */}
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: -16, top: 3, width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 0 3px rgba(5,150,105,0.15)' }} />
                  <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text)' }}>Fase Panen Optimal (Bulan 3)</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Pemanenan bertahap saat kematangan optimal tercapai. Hubungi pengepul lokal terdaftar untuk penjemputan barang langsung.</div>
                </div>
              </div>
            </div>

            {/* Buyer Matchmaking Integration */}
            <div className="card" style={{ padding: 14 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, margin: '0 0 10px', color: 'var(--text)' }}>
                <i className="fas fa-handshake" style={{ marginRight: 6, color: 'var(--primary)' }} />
                Pengepul Terdekat yang Siap Menampung di {location}
              </h4>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '0 0 12px' }}>AI mencocokkan beberapa agen pembelian aktif di dekat lahan Anda yang bersedia membeli komoditas {commodity}:</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {buyers.map((b, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text)' }}>{b.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                        <i className="fas fa-map-marker-alt" style={{ marginRight: 4 }} /> {b.region} ({b.distance})
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)' }}>
                        <i className="fas fa-star" style={{ color: '#f59e0b', marginRight: 4 }} /> {b.rating}
                      </span>
                      <button
                        onClick={() => showToast(`Menghubungi ${b.name.split(' ')[0]}...`, 'success')}
                        style={{
                          border: 'none', background: 'var(--primary)', color: '#fff',
                          borderRadius: 6, padding: '5px 12px', fontSize: 10, fontWeight: 600, cursor: 'pointer'
                        }}
                      >
                        Hubungi
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        )}
      </div>
    </>
  );
}
