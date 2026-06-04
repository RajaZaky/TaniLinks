import { useState } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useToast } from '../../hooks/useToast';

const shipments = [
  { id:'RJA-2401', from:'Jawa Tengah', to:'Jakarta', status:'transit', statusLabel:'Dalam Transit', statusClass:'on-time', eta:'12 Juni 2026', commodity:'Cabai Merah', qty:'2.5 ton', temp:'18°C' },
  { id:'RJA-2398', from:'Jawa Barat', to:'Surabaya', status:'transit', statusLabel:'Dalam Transit', statusClass:'on-time', eta:'11 Juni 2026', commodity:'Bawang Merah', qty:'5 ton', temp:'22°C' },
  { id:'RJA-2395', from:'Jawa Timur', to:'Medan', status:'transit', statusLabel:'Dalam Transit', statusClass:'delayed', eta:'13 Juni 2026', commodity:'Kentang', qty:'3.2 ton', temp:'16°C' },
  { id:'RJA-2390', from:'Jawa Tengah', to:'Bandung', status:'pending', statusLabel:'Menunggu Pickup', statusClass:'on-time', eta:'14 Juni 2026', commodity:'Wortel', qty:'1.8 ton', temp:'—' },
  { id:'RJA-2387', from:'Sumatera Utara', to:'Jakarta', status:'pending', statusLabel:'Menunggu Konfirmasi', statusClass:'at-risk', eta:'15 Juni 2026', commodity:'Tomat', qty:'4 ton', temp:'—' },
  { id:'RJA-2380', from:'Jawa Barat', to:'Semarang', status:'delivered', statusLabel:'Terkirim', statusClass:'on-time', eta:'9 Juni 2026', commodity:'Kubis', qty:'2 ton', temp:'20°C' },
  { id:'RJA-2375', from:'Jawa Tengah', to:'Yogyakarta', status:'delivered', statusLabel:'Terkirim', statusClass:'on-time', eta:'8 Juni 2026', commodity:'Beras Premium', qty:'6 ton', temp:'26°C' },
  { id:'RJA-2370', from:'Jawa Timur', to:'Bali', status:'delivered', statusLabel:'Terkirim', statusClass:'on-time', eta:'7 Juni 2026', commodity:'Mangga', qty:'1.5 ton', temp:'15°C' },
];

export default function CheckPage() {
  const [tab, setTab] = useState<'fresh'|'distribution'>('fresh');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<typeof freshResults[0]|null>(null);
  const { showToast } = useToast();

  const resetScan = () => { setIsScanning(false); setScanResult(null); };
  const startScan = () => { setIsScanning(true); setScanResult(null); setTimeout(() => { const r = freshResults[Math.floor(Math.random()*3)]; setIsScanning(false); setScanResult(r); }, 1800); };

  const [shipmentFilter, setShipmentFilter] = useState('all');
  const filteredShipments = shipmentFilter === 'all' ? shipments : shipments.filter(s=>s.status===shipmentFilter);

  return (
    <>
      <Topbar title="Check" breadcrumb="Kesegaran &" breadcrumbHighlight="distribusi">
        <button className="icon-btn" style={{position:'relative',width:32,height:32,borderRadius:'50%',border:'none',background:'var(--bg)',cursor:'pointer'}}><i className="fas fa-bell" /><span className="dot" /></button>
      </Topbar>

      <div className="page-content">
        {/* TABS */}
        <div style={{display:'flex',background:'var(--bg)',borderRadius:8,padding:3,marginBottom:12,position:'sticky',top:48,zIndex:40,border:'1px solid var(--border)'}}>
          <button onClick={()=>setTab('fresh')} style={{flex:1,textAlign:'center',padding:'8px 0',borderRadius:6,fontSize:12,fontWeight:600,cursor:'pointer',border:'none',background:tab==='fresh'?'var(--primary)':'transparent',color:tab==='fresh'?'#fff':'var(--text-muted)',fontFamily:'var(--font)',transition:'all .2s ease'}}><i className="fas fa-carrot" style={{marginRight:4}} /> Fresh Check</button>
          <button onClick={()=>setTab('distribution')} style={{flex:1,textAlign:'center',padding:'8px 0',borderRadius:6,fontSize:12,fontWeight:600,cursor:'pointer',border:'none',background:tab==='distribution'?'var(--primary)':'transparent',color:tab==='distribution'?'#fff':'var(--text-muted)',fontFamily:'var(--font)',transition:'all .2s ease'}}><i className="fas fa-truck" style={{marginRight:4}} /> Distribution Check</button>
        </div>

        {/* FRESH CHECK */}
        {tab === 'fresh' && (
          <div className="fade-in">
            <div style={{width:'100%',height:220,background:'#0f172a',borderRadius:'var(--radius)',overflow:'hidden',position:'relative',display:'flex',alignItems:'center',justifyContent:'center'}}>
              {!scanResult && !isScanning && (
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:10,color:'rgba(255,255,255,.5)',zIndex:1,textAlign:'center'}}>
                  <i className="fas fa-camera" style={{fontSize:40}} /><span style={{fontSize:12}}>Arahkan kamera ke komoditas</span>
                </div>
              )}
              {isScanning && (
                <div style={{position:'absolute',inset:0,zIndex:5,background:'rgba(5,150,105,.08)',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:10}}>
                  <div style={{position:'absolute',left:0,right:0,height:2,background:'linear-gradient(90deg,transparent,#34d399,transparent)',animation:'scanDown 1.8s ease-in-out infinite'}} />
                  <span style={{color:'#fff',fontSize:13,fontWeight:600,textShadow:'0 1px 4px rgba(0,0,0,.5)'}}>Menganalisis kesegaran...</span>
                </div>
              )}
              <div style={{position:'absolute',bottom:0,left:0,right:0,background:'linear-gradient(transparent,rgba(0,0,0,.7))',padding:'32px 12px 10px',display:'flex',gap:8,zIndex:2}}>
                <button onClick={()=>showToast('Gallery akan segera hadir','info')} style={{flex:1,padding:9,borderRadius:6,border:'none',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'var(--font)',background:'rgba(255,255,255,.15)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',gap:5}}><i className="fas fa-images" /> Gallery</button>
                <button onClick={isScanning?undefined:startScan} style={{flex:1,padding:9,borderRadius:6,border:'none',fontSize:12,fontWeight:600,cursor:isScanning?'default':'pointer',fontFamily:'var(--font)',background:isScanning?'rgba(255,255,255,.15)':'var(--primary)',color:isScanning?'#fff':'#fff',display:'flex',alignItems:'center',justifyContent:'center',gap:5}}><i className="fas fa-search" /> {isScanning?'Scanning...':'Scan'}</button>
                {scanResult && <button onClick={resetScan} style={{flex:1,padding:9,borderRadius:6,border:'none',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'var(--font)',background:'rgba(255,255,255,.15)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',gap:5}}><i className="fas fa-redo" /> Ulang</button>}
              </div>
            </div>

            {scanResult && (
              <div className="slide-up" style={{background:'var(--bg-card)',borderRadius:'var(--radius)',border:'1px solid var(--border)',padding:16,marginTop:12}}>
                <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:16}}>
                  <div style={{width:80,height:80,borderRadius:'50%',flexShrink:0,background:`conic-gradient(${scanResult.color} ${scanResult.score*3.6}deg,#f1f5f9 0)`,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <div style={{textAlign:'center'}}><div style={{fontSize:24,fontWeight:900}}>{scanResult.score}%</div><div style={{fontSize:8,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase'}}>freshness</div></div>
                  </div>
                  <div style={{flex:1}}>
                    <span style={{display:'inline-block',padding:'3px 10px',borderRadius:12,fontSize:11,fontWeight:700,marginBottom:4,background:scanResult.status==='fresh'?'#d1fae5':scanResult.status==='medium'?'#fef3c7':'#fee2e2',color:scanResult.status==='fresh'?'#065f46':scanResult.status==='medium'?'#92400e':'#991b1b'}}>{scanResult.label}</span>
                    <div style={{fontSize:15,fontWeight:700}}>{scanResult.spoilLabel}</div>
                    <div style={{fontSize:11,color:'var(--text-muted)'}}>Estimasi sebelum busuk</div>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginTop:10}}><span style={{fontSize:10,color:'var(--text-muted)',whiteSpace:'nowrap'}}>AI Confidence</span><div style={{flex:1,height:4,background:'var(--border)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',borderRadius:2,background:scanResult.color,width:`${scanResult.conf}%`}} /></div><span style={{fontSize:11,fontWeight:600}}>{scanResult.conf}%</span></div>
                  </div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,paddingTop:12,borderTop:'1px solid var(--border)'}}>
                  {[{v:scanResult.colorIdx,l:'Color Index'},{v:scanResult.texture,l:'Texture'},{v:scanResult.humidity,l:'Humidity'}].map(m=>(<div key={m.l} style={{textAlign:'center',padding:'8px 4px',background:'var(--bg)',borderRadius:6}}><div style={{fontSize:16,fontWeight:700}}>{m.v}</div><div style={{fontSize:10,color:'var(--text-muted)',marginTop:1}}>{m.l}</div></div>))}
                </div>
                <div style={{marginTop:12,padding:'10px 12px',borderRadius:6,fontSize:12,fontWeight:500,display:'flex',alignItems:'center',gap:8,background:scanResult.status==='fresh'?'#f0fdf4':scanResult.status==='medium'?'#fffbeb':'#fef2f2',color:scanResult.status==='fresh'?'#065f46':scanResult.status==='medium'?'#92400e':'#991b1b',border:`1px solid ${scanResult.status==='fresh'?'#86efac':scanResult.status==='medium'?'#fcd34d':'#fca5a5'}`}}>
                  <i className={`fas ${scanResult.status==='fresh'?'fa-check-circle':scanResult.status==='medium'?'fa-exclamation-triangle':'fa-exclamation-circle'}`} /><span>{scanResult.recText}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* DISTRIBUTION CHECK */}
        {tab === 'distribution' && (
          <div className="fade-in">
            <div style={{display:'flex',gap:2,marginBottom:12}}>
              {[{key:'all',label:'Semua',count:8},{key:'transit',label:'Transit',count:3},{key:'pending',label:'Pending',count:2},{key:'delivered',label:'Selesai',count:3}].map(sf=>(<button key={sf.key} onClick={()=>setShipmentFilter(sf.key)} style={{flex:1,textAlign:'center',padding:'9px 4px',background:shipmentFilter===sf.key?'var(--primary)':'#fff',border:shipmentFilter===sf.key?'none':'1px solid var(--border)',cursor:'pointer',fontFamily:'var(--font)',fontSize:11,fontWeight:600,color:shipmentFilter===sf.key?'#fff':'var(--text-muted)',transition:'all .15s ease',borderRadius:6}}><span style={{display:'block',fontSize:15,fontWeight:800,marginBottom:1}}>{sf.count}</span>{sf.label}</button>))}
            </div>

            {filteredShipments.map(s=>{
              const tagStyle = s.statusClass==='on-time'?{background:'#d1fae5',color:'#065f46'}:s.statusClass==='delayed'?{background:'#fef3c7',color:'#92400e'}:{background:'#fee2e2',color:'#991b1b'};
              return (
                <div key={s.id} style={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:12,marginBottom:8,cursor:'pointer',transition:'all .15s ease'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                    <div><div style={{fontWeight:700,fontSize:13}}>{s.commodity} <span style={{fontWeight:400,color:'var(--text-muted)',fontSize:11}}>{s.qty}</span></div><div style={{fontSize:11,color:'var(--text-muted)'}}>{s.id}</div></div>
                    <span className="tag" style={{fontSize:10,fontWeight:600,padding:'2px 8px',borderRadius:8,...tagStyle}}>{s.statusLabel}</span>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8,fontSize:12}}>
                    <span>{s.from}</span><span style={{width:8,height:8,borderRadius:'50%',flexShrink:0,background:'var(--primary)'}} /><span style={{flex:1,height:1.5,background:'var(--border)'}} /><span style={{width:8,height:8,borderRadius:'50%',flexShrink:0,background:s.status==='delivered'?'var(--primary)':'var(--border)'}} /><span>{s.to}</span>
                  </div>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--text-muted)'}}>
                    <span><i className="fas fa-calendar-alt" style={{marginRight:3}} />ETA: {s.eta}</span>
                    <span>{s.temp!=='—'?<><i className="fas fa-thermometer-half" style={{marginRight:3}} />{s.temp}</>:s.temp}</span>
                  </div>
                </div>
              );
            })}

            {/* Traceability */}
            <div style={{background:'linear-gradient(135deg,#022c22,#047857)',borderRadius:'var(--radius)',padding:16,color:'#fff',textAlign:'center',marginBottom:12,marginTop:12}}>
              <div style={{fontSize:13,fontWeight:700}}>Verifikasi Blockchain</div>
              <div style={{fontSize:11,opacity:.7,marginTop:2}}>Traceability via Polygon</div>
              <div style={{width:72,height:72,background:'#fff',borderRadius:8,margin:'8px auto',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36}}>📱</div>
              <div style={{fontSize:12,fontWeight:600}}>Scan QR pada kemasan</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:6,marginTop:10}}>
                {[{i:'fa-seedling',l:'Panen'},{i:'fa-box',l:'Sortir'},{i:'fa-truck',l:'Kirim'},{i:'fa-store',l:'Sampai'}].map(s=>(<div key={s.l} style={{textAlign:'center',fontSize:10,opacity:.8}}><i className={`fas ${s.i}`} style={{display:'block',fontSize:15,marginBottom:3}} />{s.l}</div>))}
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:8}}>
              <div className="card" style={{padding:12}}><div style={{fontSize:10,color:'var(--text-muted)',marginBottom:2}}>Rata-rata Transit</div><div style={{fontSize:16,fontWeight:700}}>2.4 <span style={{fontSize:11,color:'var(--text-muted)'}}>hari</span></div><div style={{fontSize:10,color:'var(--primary)',marginTop:2}}>▼ 12% lebih cepat</div></div>
              <div className="card" style={{padding:12}}><div style={{fontSize:10,color:'var(--text-muted)',marginBottom:2}}>Tingkat Keterlambatan</div><div style={{fontSize:16,fontWeight:700}}>3.2<span style={{fontSize:11,color:'var(--text-muted)'}}>%</span></div><div style={{fontSize:10,color:'var(--danger)',marginTop:2}}>▲ 0.5% dari bulan lalu</div></div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const freshResults = [
  { score:92, status:'fresh',label:'Fresh',spoilLabel:'3–4 hari lagi',colorIdx:'Normal',texture:'Kencang',humidity:'82%',conf:94,color:'#059669',recText:'Aman untuk distribusi jarak jauh & ekspor.' },
  { score:87, status:'fresh',label:'Fresh',spoilLabel:'2–3 hari lagi',colorIdx:'Normal',texture:'Kencang',humidity:'78%',conf:91,color:'#059669',recText:'Aman untuk pengiriman & penyimpanan.' },
  { score:64, status:'medium',label:'Medium',spoilLabel:'1–2 hari lagi',colorIdx:'Minor',texture:'Agak Lunak',humidity:'71%',conf:85,color:'#d97706',recText:'Prioritaskan distribusi lokal. Konsumsi dalam 48 jam.' },
];
