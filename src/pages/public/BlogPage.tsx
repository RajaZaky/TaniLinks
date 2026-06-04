export default function BlogPage() {
  return (
    <>
      <div className="header" style={{ background: 'linear-gradient(135deg, #022c22, #047857)', color: 'white', padding: '60px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>Blog & Artikel</h1>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.9)' }}>Wawasan terbaru tentang agrikultur dan teknologi</p>
      </div>
      <div className="container" style={{ padding: '48px 20px' }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {['Prediksi Harga Cabai 3 Bulan ke Depan', 'Tips Panen Raya untuk Petani Cabai', 'Traceability Blockchain untuk Produk Pertanian', 'AI dalam Agrikultur Modern'].map((title, i) => (
            <div key={i} className="card" style={{ cursor: 'pointer', padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 180, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>
                {['🌶️', '🌾', '🔗', '🤖'][i]}
              </div>
              <div style={{ padding: 20 }}>
                <span className="tag tag-green" style={{ marginBottom: 8 }}>{['Analisis Harga', 'Tips & Trik', 'Teknologi', 'AI'][i]}</span>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: '8px 0' }}>{title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Artikel lengkap akan segera tersedia.</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
