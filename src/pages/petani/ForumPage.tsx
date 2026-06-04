import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const threads = [
  { id:1, cat:'harga', catLabel:'Harga Pasar', catColor:'#059669', user:'Pak Budi', avatar:'PB', avatarBg:'#059669', loc:'Jawa Tengah', time:'12 menit lalu', title:'Harga cabai di Jogja turun drastis, kenapa?', preview:'Baru saja cek pasar induk, harga cabai merah keriting turun sampai 30% dibanding minggu lalu...', upvotes:24, replies:8, views:342, hot:true },
  { id:2, cat:'panen', catLabel:'Panen', catColor:'#d97706', user:'Bu Ani', avatar:'BA', avatarBg:'#2563eb', loc:'Jawa Barat', time:'34 menit lalu', title:'Sharing: panen mangga organik hasil memuaskan', preview:'Musim ini panen mangga harum manis full organik. Tanpa pestisida, hasil 2x lipat...', upvotes:15, replies:12, views:230, hot:false },
  { id:3, cat:'hama', catLabel:'Hama & Penyakit', catColor:'#dc2626', user:'Haji Rahmat', avatar:'HR', avatarBg:'#d97706', loc:'Sumatera Utara', time:'1 jam lalu', title:'Tomat cepat busuk karena cuaca panas ekstrem', preview:'Cuaca panas ekstrem akhir-akhir ini bikin tomat cepet lembek...', upvotes:31, replies:18, views:450, hot:true },
  { id:4, cat:'distribusi', catLabel:'Distribusi', catColor:'#7c3aed', user:'Siti Nur', avatar:'SN', avatarBg:'#7c3aed', loc:'Jawa Timur', time:'2 jam lalu', title:'Ada yg bisa kirim ke Surabaya minggu ini?', preview:'Punya 2 ton kentang Dieng ready. Cari pengepul atau ekspedisi...', upvotes:8, replies:5, views:120, hot:false },
  { id:5, cat:'logistik', catLabel:'Logistik', catColor:'#0ea5e9', user:'Kelompok Tani Muda', avatar:'KT', avatarBg:'#db2777', loc:'Bali', time:'3 jam lalu', title:'Rekomendasi ekspedisi cold-chain murah?', preview:'Butuh referensi jasa kirim cold-chain yg terjangkau...', upvotes:19, replies:22, views:310, hot:false },
  { id:6, cat:'freshcheck', catLabel:'AI Fresh Check', catColor:'#059669', user:'Agus Tekno', avatar:'AT', avatarBg:'#0891b2', loc:'Jakarta', time:'4 jam lalu', title:'Coba AI Fresh Check, hasilnya akurat banget!', preview:'Baru nyoba fitur AI Fresh Check buat cek kesegaran cabai. Hasilnya 91% fresh!', upvotes:42, replies:15, views:520, hot:true },
  { id:7, cat:'harga', catLabel:'Harga Pasar', catColor:'#059669', user:'Dewi Pasar', avatar:'DP', avatarBg:'#e11d48', loc:'DKI Jakarta', time:'5 jam lalu', title:'Update: harga bawang merah naik 15%', preview:'Pantauan pasar Kramat Jati pagi ini. Bawang merah Brebes naik...', upvotes:12, replies:7, views:280, hot:false },
  { id:8, cat:'marketplace', catLabel:'Marketplace', catColor:'#f59e0b', user:'Juragan Sayur', avatar:'JS', avatarBg:'#ca8a04', loc:'Jawa Barat', time:'6 jam lalu', title:'Tips jualan di marketplace biar laris', preview:'Udah 3 bulan jualan sayur di marketplace TaniLink. Sharing tips...', upvotes:28, replies:34, views:610, hot:true },
];

export default function ForumPage() {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const navigate = useNavigate();

  const categories = ['all','harga','distribusi','hama','panen','logistik','freshcheck','marketplace'];
  const labels: Record<string,string> = {all:'Semua',harga:'Harga Pasar',distribusi:'Distribusi',hama:'Hama & Penyakit',panen:'Panen',logistik:'Logistik',freshcheck:'AI Fresh Check',marketplace:'Marketplace'};

  const filtered = threads.filter(t => (activeCat==='all'||t.cat===activeCat) && (!search||t.title.toLowerCase().includes(search.toLowerCase())));

  return (
    <>
      <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'#fff',borderBottom:'1px solid var(--border)',position:'sticky',top:0,zIndex:50}}>
        <button onClick={()=>navigate('/petani/dashboard')} style={{width:30,height:30,borderRadius:'50%',border:'none',background:'var(--bg)',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center'}}><i className="fas fa-arrow-left" /></button>
        <h3 style={{fontSize:15,fontWeight:700,flex:1}}>Forum Komunitas</h3>
      </div>

      <div style={{padding:'8px 12px'}}>
        <div style={{display:'flex',alignItems:'center',gap:8,background:'var(--bg)',border:'1px solid var(--border)',borderRadius:8,padding:'8px 12px'}}>
          <i className="fas fa-search" style={{color:'var(--text-muted)',fontSize:13}} />
          <input type="text" placeholder="Cari diskusi..." value={search} onChange={e=>setSearch(e.target.value)} style={{border:'none',background:'transparent',outline:'none',flex:1,fontSize:12,fontFamily:'var(--font)'}} />
        </div>
      </div>

      <div style={{display:'flex',gap:6,overflowX:'auto',padding:'8px 12px',scrollbarWidth:'none'}}>
        {categories.map(cat=>(<button key={cat} onClick={()=>setActiveCat(cat)} style={{flexShrink:0,padding:'6px 14px',borderRadius:14,border:`1px solid ${activeCat===cat?'var(--primary)':'var(--border)'}`,fontSize:11,fontWeight:500,cursor:'pointer',whiteSpace:'nowrap',background:activeCat===cat?'var(--primary)':'#fff',color:activeCat===cat?'#fff':'var(--text)',fontFamily:'var(--font)',transition:'all .15s ease'}}>{labels[cat]}</button>))}
      </div>

      <div style={{padding:'4px 12px',display:'flex',gap:8,overflowX:'auto',scrollbarWidth:'none'}}>
        {[{c:124,l:'Harga Cabai'},{c:89,l:'Panen Raya'},{c:67,l:'Logistik'},{c:45,l:'AI Check'}].map(t=>(<div key={t.l} style={{flexShrink:0,background:'var(--bg)',borderRadius:6,padding:'8px 12px',fontSize:11,cursor:'pointer'}}><span style={{fontWeight:700,fontSize:13,color:'var(--primary)'}}>🔥 {t.c}</span><div style={{color:'var(--text-muted)',fontSize:10}}>{t.l}</div></div>))}
      </div>

      <div style={{padding:'8px 12px',paddingBottom:80}}>
        {filtered.map(t => (
          <div key={t.id} onClick={()=>navigate(`/petani/forum/${t.id}`)} style={{display:'flex',gap:10,padding:'12px 0',borderBottom:'1px solid var(--border)',cursor:'pointer',transition:'background .12s ease'}}>
            <div style={{width:32,height:32,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#fff',background:t.avatarBg}}>{t.avatar}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:10,color:'var(--text-muted)',marginBottom:2}}>{t.user} · {t.loc} · {t.time} <span style={{padding:'1px 6px',borderRadius:6,fontWeight:600,fontSize:9,marginLeft:4,background:`${t.catColor}15`,color:t.catColor}}>{t.catLabel}</span></div>
              <div style={{fontSize:13,fontWeight:600,lineHeight:1.4,marginBottom:2}}>{t.title}</div>
              <div style={{fontSize:11,color:'var(--text-muted)',lineHeight:1.4,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{t.preview}</div>
              <div style={{display:'flex',gap:14,marginTop:4,fontSize:10,color:'var(--text-muted)'}}>
                <span className={t.hot?'hot':''} style={t.hot?{color:'#ef4444',fontWeight:600}:{}}><i className="fas fa-arrow-up" /> {t.upvotes}</span>
                <span><i className="fas fa-comment" /> {t.replies} balasan</span>
                <span><i className="fas fa-eye" /> {t.views}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={()=>navigate('/petani/forum/create')} style={{position:'fixed',bottom:80,right:16,zIndex:200,width:48,height:48,borderRadius:'50%',background:'var(--primary)',color:'#fff',border:'none',fontSize:20,cursor:'pointer',boxShadow:'0 4px 16px rgba(5,150,105,.35)',display:'flex',alignItems:'center',justifyContent:'center'}}><i className="fas fa-plus" /></button>
    </>
  );
}
