import { useState } from 'react'; import { Topbar } from '../../components/layout/Topbar';
export default function PredictionPage() {
  const [timeframe, setTimeframe] = useState(30);
  return (<>
    <Topbar title="Prediksi Harga" breadcrumb="AI-powered forecast" breadcrumbHighlight="ensemble LSTM + XGBoost + SARIMA" />
    <div className="page-content">
      <div style={{display:'flex',gap:8,marginBottom:12,flexWrap:'wrap'}}>
        <select style={{padding:'7px 10px',border:'1px solid var(--border)',borderRadius:4,fontSize:12,fontFamily:'var(--font)',background:'#fff'}}><option>Cabai Merah</option><option>Bawang Merah</option><option>Beras Premium</option><option>Wortel</option><option>Kentang</option><option>Tomat</option></select>
        <select style={{padding:'7px 10px',border:'1px solid var(--border)',borderRadius:4,fontSize:12,fontFamily:'var(--font)',background:'#fff'}}><option>Nasional</option><option>Jawa Tengah</option><option>Jawa Barat</option><option>Jawa Timur</option><option>Sumatera Utara</option></select>
        <div style={{display:'flex',gap:3}}>{[30,60,90].map(d=>(<button key={d} className={`btn btn-sm ${timeframe===d?'btn-primary':'btn-outline'}`} onClick={()=>setTimeframe(d)}>{d} Hari</button>))}</div>
      </div>
      <div className="prediction-header" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:16}}>
        <div className="scenario-card best"><div className="scenario-label" style={{color:'#059669'}}>📈 Best Case</div><div className="scenario-price" style={{color:'#059669'}}>Rp 32.400</div><div className="scenario-desc">+12.5% dari harga saat ini</div></div>
        <div className="scenario-card mid"><div className="scenario-label" style={{color:'#d97706'}}>📊 Most Likely</div><div className="scenario-price" style={{color:'#d97706'}}>Rp 29.800</div><div className="scenario-desc">+4.8% dari harga saat ini</div></div>
        <div className="scenario-card worst"><div className="scenario-label" style={{color:'#dc2626'}}>📉 Worst Case</div><div className="scenario-price" style={{color:'#dc2626'}}>Rp 26.200</div><div className="scenario-desc">-8.1% dari harga saat ini</div></div>
      </div>
      <div className="card"><div className="card-header"><h3><i className="fas fa-chart-line" style={{color:'var(--primary)',marginRight:6}} /> Historis & Prediksi {timeframe} Hari</h3><div style={{display:'flex',gap:12,fontSize:10}}><span><span style={{display:'inline-block',width:10,height:2,background:'#059669',verticalAlign:'middle',marginRight:3}} /> Historis</span><span><span style={{display:'inline-block',width:10,height:2,background:'#f59e0b',borderTop:'2px dashed #f59e0b',verticalAlign:'middle',marginRight:3}} /> Prediksi</span><span><span style={{display:'inline-block',width:10,height:2,background:'rgba(245,158,11,0.2)',verticalAlign:'middle',marginRight:3}} /> Confidence 80%</span></div></div><div style={{width:'100%',height:260,background:'var(--bg)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-muted)',fontSize:32}}>📊</div></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginTop:12}}>
        {[{l:'Akurasi Model (MAE)',v:'< 8%',s:'30 hari terakhir'},{l:'Model Utama',v:'Ensemble',s:'LSTM + XGBoost + SARIMA'},{l:'Data Source',v:'7 Sumber',s:'BPS, BMKG, Kementan, Pasar Induk'}].map(m=>(<div key={m.l} className="card" style={{padding:12,textAlign:'center'}}><div style={{fontSize:10,color:'var(--text-muted)',marginBottom:2}}>{m.l}</div><div style={{fontSize:18,fontWeight:800,color:'var(--primary)'}}>{m.v}</div><div style={{fontSize:10,color:'var(--text-muted)'}}>{m.s}</div></div>))}
      </div>
      <div className="card" style={{marginTop:12}}><div className="card-header"><h3><i className="fas fa-calendar-alt" style={{color:'var(--secondary)',marginRight:6}} /> Event Mendatang</h3></div><div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
        {[{c:'#f59e0b',t:'Ramadan 2026',d:'Feb-Mar 2026 · Lonjakan demand +40%'},{c:'#22c55e',t:'Panen Raya Cabai',d:'Jun-Jul 2026 · Potensi penurunan -15%'},{c:'#ef4444',t:'El Nino Forecast',d:'Agu-Okt 2026 · Risiko gagal panen'}].map(e=>(<div key={e.t} style={{padding:'12px 20px',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',display:'flex',alignItems:'center',gap:12}}><div style={{width:4,height:40,borderRadius:2,background:e.c}} /><div><div style={{fontWeight:600,fontSize:13}}>{e.t}</div><div style={{fontSize:11,color:'var(--text-muted)'}}>{e.d}</div></div></div>))}
      </div></div>
    </div>
  </>);
}
