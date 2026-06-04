import { useState } from 'react'; import { Topbar } from '../../components/layout/Topbar'; import { useToast } from '../../hooks/useToast';
const shipments = [
  {id:'TRX-001',crop:'Cabai Merah',icon:'🌶️',from:'Petani Suparman (Jateng)',to:'Pasar Induk Cipinang (Jakarta)',status:'progress',eta:'12 Mei 2026',vehicle:'Truk Reefer',qty:'500 kg',trace:true},
  {id:'TRX-002',crop:'Bawang Merah',icon:'🧅',from:'Kelompok Tani Makmur (Brebes)',to:'Supermarket Segar (Bandung)',status:'progress',eta:'10 Mei 2026',vehicle:'Pickup',qty:'200 kg',trace:true},
  {id:'TRX-003',crop:'Beras Premium',icon:'🌾',from:'Petani Haji Rahmat (Sumut)',to:'Restoran Padang (Medan)',status:'delivered',eta:'5 Mei 2026',vehicle:'Truk',qty:'1.000 kg',trace:true},
  {id:'TRX-004',crop:'Wortel',icon:'🥕',from:'Petani Dewi (Jatim)',to:'Pasar Modern (Surabaya)',status:'delivered',eta:'4 Mei 2026',vehicle:'Pickup',qty:'150 kg',trace:false},
  {id:'TRX-005',crop:'Kentang',icon:'🥔',from:'Petani Dieng (Jateng)',to:'Distributor Sayur (Semarang)',status:'progress',eta:'14 Mei 2026',vehicle:'Truk Reefer',qty:'800 kg',trace:true},
  {id:'TRX-006',crop:'Tomat',icon:'🍅',from:'Kelompok Tani Subur (Jabar)',to:'Hotel Bintang (Jakarta)',status:'delivered',eta:'3 Mei 2026',vehicle:'Pickup',qty:'100 kg',trace:false},
  {id:'TRX-007',crop:'Mangga',icon:'🥭',from:'Petani Mangga Manis (Jatim)',to:'Eksportir Buah (Surabaya)',status:'delivered',eta:'2 Mei 2026',vehicle:'Truk Reefer',qty:'300 kg',trace:true},
  {id:'TRX-008',crop:'Cabai Merah',icon:'🌶️',from:'Petani Suparman (Jateng)',to:'Pasar Tradisional (Solo)',status:'pending',eta:'15 Mei 2026',vehicle:'Pickup',qty:'250 kg',trace:false},
];
const statusLabels: Record<string,string> = {progress:'Dalam Pengiriman',delivered:'Telah Sampai',pending:'Siap Dikirim'};
const statusColors: Record<string,string> = {progress:'#2563eb',delivered:'#059669',pending:'#d97706'};

export default function DistributionPage() {
  const [filter, setFilter] = useState('all'); const { showToast } = useToast();
  const filtered = filter==='all'?shipments:shipments.filter(s=>s.status===filter);

  return (<>
    <Topbar title="Distribusi" breadcrumb="Pengiriman &" breadcrumbHighlight="traceability" />
    <div className="page-content">
      <div className="trace-section" style={{background:'linear-gradient(135deg,#022c22,#047857)',borderRadius:'var(--radius)',padding:16,color:'#fff',textAlign:'center',marginBottom:12}}>
        <div style={{fontSize:14,fontWeight:600,opacity:.8}}>BLOCKCHAIN TRACEABILITY</div>
        <div style={{fontSize:22,fontWeight:800,margin:'8px 0'}}>Verifikasi Asal Produk</div>
        <div style={{fontSize:13,opacity:.7}}>Scan QR code pada kemasan untuk verifikasi rantai pasok berbasis Polygon</div>
        <div style={{width:80,height:80,background:'#fff',borderRadius:8,margin:'10px auto',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40}}>📱</div>
        <button className="btn" style={{background:'#fff',color:'#047857',fontWeight:700,fontSize:14,padding:'10px 24px'}} onClick={()=>showToast('Kamera akan terbuka untuk scan QR','info')}><i className="fas fa-qrcode" /> Scan QR Code</button>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:6,marginTop:10}}>{[{i:'fa-seedling',l:'Asal Petani'},{i:'fa-calendar-check',l:'Tgl Panen'},{i:'fa-truck',l:'Rute Kirim'},{i:'fa-shield-alt',l:'Verifikasi'}].map(s=>(<div key={s.l} className="trace-step" style={{textAlign:'center',fontSize:10,opacity:.8}}><i className={`fas ${s.i}`} style={{display:'block',fontSize:16,marginBottom:3}} />{s.l}</div>))}</div>
      </div>
      <div style={{display:'flex',gap:2,marginBottom:12}}>
        {[{k:'all',l:'Semua',c:8},{k:'progress',l:'Dikirim',c:3},{k:'delivered',l:'Sampai',c:4},{k:'pending',l:'Siap',c:1}].map(sf=>(<button key={sf.k} onClick={()=>setFilter(sf.k)} style={{flex:1,textAlign:'center',padding:'10px 6px',background:filter===sf.k?'var(--primary)':'#fff',border:filter===sf.k?'none':'1px solid var(--border)',cursor:'pointer',fontFamily:'var(--font)',fontSize:11,fontWeight:600,color:filter===sf.k?'#fff':'var(--text-muted)',transition:'all .15s ease',borderRadius:6}}><span style={{display:'block',fontSize:16,fontWeight:800,marginBottom:1}}>{sf.c}</span>{sf.l}</button>))}
      </div>
      {filtered.map(s=>(<div key={s.id} style={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:12,marginBottom:8,cursor:'pointer',transition:'all .15s ease'}}>
        <div className="sh-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}><div><div style={{fontWeight:700,fontSize:14}}>{s.icon} {s.crop} <span style={{fontSize:12,color:'var(--text-muted)'}}>{s.qty}</span></div><div style={{fontSize:12,color:'var(--text-muted)',marginTop:2}}>{s.id}</div></div><span className="tag" style={{background:`${statusColors[s.status]}15`,color:statusColors[s.status],fontSize:11}}>{statusLabels[s.status]}</span></div>
        <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8,fontSize:12}}><span>{s.from.split('(')[0].trim()}</span><span style={{width:8,height:8,borderRadius:'50%',flexShrink:0,background:statusColors[s.status]}} /><span style={{flex:1,height:1.5,background:'var(--border)'}} /><span style={{width:8,height:8,borderRadius:'50%',flexShrink:0,background:s.status==='delivered'?statusColors.delivered:'var(--border)'}} /><span>{s.to.split('(')[0].trim()}</span></div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text-muted)'}}><span><i className="fas fa-truck" /> {s.vehicle}</span><span><i className="fas fa-clock" /> ETA: {s.eta}</span>{s.trace&&<span style={{color:'var(--primary)',fontWeight:600}}><i className="fas fa-shield-alt" /> Traceable</span>}</div>
      </div>))}
    </div>
  </>);
}
