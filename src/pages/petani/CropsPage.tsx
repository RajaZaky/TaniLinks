import { Topbar } from '../../components/layout/Topbar'; import { formatPrice } from '../../config/constants';
const crops = [{id:1,icon:'🌶️',name:'Cabai Merah',category:'Hortikultura',cycle:'75-90 hari',farmers:128,collectors:24,price:28500,change:2.4,high:34200,low:18500,avg:27800,volume:'12.450 ton',bg:'#fef2f2'},
{id:2,icon:'🧅',name:'Bawang Merah',category:'Hortikultura',cycle:'60-75 hari',farmers:98,collectors:18,price:18200,change:-1.2,high:24500,low:14200,avg:19600,volume:'8.200 ton',bg:'#fff7ed'},
{id:3,icon:'🌾',name:'Beras Premium',category:'Biji-bijian',cycle:'110-130 hari',farmers:210,collectors:35,price:14500,change:0.8,high:16800,low:12100,avg:14200,volume:'25.600 ton',bg:'#fefce8'},
{id:4,icon:'🥕',name:'Wortel',category:'Sayuran',cycle:'75-90 hari',farmers:67,collectors:12,price:12800,change:3.5,high:15600,low:9800,avg:11800,volume:'5.400 ton',bg:'#fff7ed'}];

export default function CropsPage() {
  const params = new URLSearchParams(window.location.search); const cropId = parseInt(params.get('id')||'1'); const crop = crops.find(c=>c.id===cropId)||crops[0];
  return (<>
    <Topbar title="Detail Komoditas" breadcrumb="Profil lengkap" breadcrumbHighlight={crop.name} />
    <div className="page-content">
      <div className="crop-header" style={{display:'flex',alignItems:'center',gap:16,padding:16,background:'var(--bg-card)',borderRadius:'var(--radius)',border:'1px solid var(--border)',marginBottom:16}}>
        <div style={{width:56,height:56,borderRadius:12,background:crop.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32}}>{crop.icon}</div>
        <div className="crop-info"><h1 style={{fontSize:18,fontWeight:800}}>{crop.name}</h1><div className="crop-meta" style={{display:'flex',gap:16,marginTop:4,fontSize:12,color:'var(--text-muted)'}}><span><i className="fas fa-tag" /> {crop.category}</span><span><i className="fas fa-history" /> Siklus: {crop.cycle}</span><span><i className="fas fa-users" /> {crop.farmers} petani aktif</span><span><i className="fas fa-store" /> {crop.collectors} pengepul</span></div></div>
        <div style={{marginLeft:'auto',textAlign:'right'}}><div style={{fontSize:20,fontWeight:800,color:'var(--primary)'}}>{formatPrice(crop.price)}</div><div style={{fontSize:12,color:crop.change>=0?'var(--primary)':'var(--danger)',fontWeight:600}}>{crop.change>=0?'▲':'▼'} {Math.abs(crop.change)}% hari ini</div></div>
      </div>
      <div className="crop-tabs" style={{display:'flex',gap:2,marginBottom:16,borderBottom:'1px solid var(--border)'}}>
        {['Harga & Data','Prediksi','Peta Distribusi','Info Siklus'].map(t=>(<button key={t} style={{padding:'8px 14px',border:'none',background:'transparent',fontSize:13,fontWeight:500,cursor:'pointer',color:t==='Harga & Data'?'var(--primary)':'var(--text-muted)',borderBottom:`2px solid ${t==='Harga & Data'?'var(--primary)':'transparent'}`,fontFamily:'var(--font)'}}>{t}</button>))}
      </div>
      <div className="grid crop-grid" style={{gridTemplateColumns:'2fr 1fr',gap:16}}>
        <div className="card"><div className="card-header"><h3>Harga 6 Bulan Terakhir</h3><span className="card-action">Lihat di Data View →</span></div><div style={{width:'100%',height:240,background:'var(--bg)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-muted)',fontSize:32}}>📈</div></div>
        <div>
          <div className="card" style={{marginBottom:12}}><h3 style={{fontSize:13,fontWeight:700,marginBottom:8}}>📊 Statistik Cepat</h3><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,fontSize:12}}>{[{l:'Harga Tertinggi',v:formatPrice(crop.high)},{l:'Harga Terendah',v:formatPrice(crop.low)},{l:'Rata-rata 30 Hari',v:formatPrice(crop.avg)},{l:'Volume (Harian)',v:crop.volume}].map(s=>(<div key={s.l} style={{padding:6,background:'var(--bg)',borderRadius:4}}><div style={{color:'var(--text-muted)',fontSize:10}}>{s.l}</div><div style={{fontWeight:700}}>{s.v}</div></div>))}</div></div>
          <div className="card"><h3 style={{fontSize:13,fontWeight:700,marginBottom:8}}>🗺️ Harga Regional</h3><div style={{fontSize:12}}>{['Jawa Tengah','Jawa Barat','Jawa Timur','Sumatera Utara','Sulawesi Selatan'].map((r,i)=>{const adj=[0,2700,-2700,-6200,-4400][i];return(<div key={r} style={{display:'flex',justifyContent:'space-between',padding:'5px 0',borderBottom:i<4?'1px solid var(--border)':'none'}}><span>{r}</span><span style={{fontWeight:700}}>{formatPrice(crop.price+adj)}</span></div>)})}</div></div>
        </div>
      </div>
      <div className="card" style={{marginTop:12}}><div className="card-header"><h3><i className="fas fa-th-large" /> Komoditas Lainnya</h3></div><div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>{crops.filter(c=>c.id!==cropId).slice(0,4).map(c=>(<div key={c.id} onClick={()=>window.location.href=`/petani/komoditas/${c.id}`} style={{padding:16,border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',textAlign:'center',cursor:'pointer',transition:'var(--transition)'}}><div style={{fontSize:28,marginBottom:4}}>{c.icon}</div><div style={{fontWeight:600,fontSize:13}}>{c.name}</div><div style={{fontSize:12,color:'var(--text-muted)'}}>{formatPrice(c.price)}/kg</div></div>))}</div></div>
    </div>
  </>);
}
