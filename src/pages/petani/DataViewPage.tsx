import { useState } from 'react'; import { Topbar } from '../../components/layout/Topbar'; import { formatPrice } from '../../config/constants';
export default function DataViewPage() {
  const [timeframe, setTimeframe] = useState(90);
  const basePrice = 28500;
  const generateData = (days:number) => { const d=[]; let p=basePrice; for(let i=0;i<days;i++){p+=(Math.random()-0.48)*p*0.012;if(p<22000)p=22000;if(p>38000)p=38000;d.push(Math.round(p))} return d; };
  const data = generateData(timeframe);
  const open = data[0], high = Math.max(...data), low = Math.min(...data), last = data[data.length-1];
  const changePercent = ((last-open)/open*100).toFixed(2); const isUp = parseFloat(changePercent)>=0;

  return (<>
    <Topbar title="Data View" breadcrumb="Analisis teknikal" breadcrumbHighlight="harga komoditas" />
    <div className="page-content">
      <div className="tv-controls" style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12,marginBottom:20}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}><span style={{fontWeight:800,fontSize:20}}>🌶️ Cabai Merah</span><span style={{background:isUp?'#d1fae5':'#fee2e2',color:isUp?'#065f46':'#991b1b',padding:'4px 12px',borderRadius:20,fontSize:13,fontWeight:600}}>{isUp?'▲':'▼'} {Math.abs(parseFloat(changePercent))}%</span></div>
        <div className="tv-timeframes" style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          {[{d:30,l:'1 Bulan'},{d:60,l:'2 Bulan'},{d:90,l:'3 Bulan'},{d:180,l:'6 Bulan'},{d:365,l:'1 Tahun'}].map(tf=>(<button key={tf.d} onClick={()=>setTimeframe(tf.d)} style={{background:timeframe===tf.d?'var(--primary)':'#f1f5f9',color:timeframe===tf.d?'#fff':'var(--text)',border:'none',padding:'6px 14px',borderRadius:8,fontSize:12,fontWeight:500,cursor:'pointer',transition:'all .2s',fontFamily:'var(--font)'}}>{tf.l}</button>))}
        </div>
      </div>
      <div className="card"><div className="card-header"><h3><i className="fas fa-chart-line" style={{color:'var(--primary)',marginRight:8}} /> Grafik Harga Cabai Merah</h3></div>
        <div style={{width:'100%',height:400,background:'var(--bg)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
          <svg width="100%" height="100%" viewBox={`0 0 1000 400`} preserveAspectRatio="none">
            <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#059669" stopOpacity="0.15"/><stop offset="100%" stopColor="#059669" stopOpacity="0.02"/></linearGradient></defs>
            <path d={`M${data.map((p,i)=>{const x=(i/(data.length-1))*950+25;const y=370-((p-low)/(high-low))*340;return (i===0?'M':'L')+x.toFixed(1)+','+y.toFixed(1)}).join(' ')}`} fill="none" stroke="#059669" strokeWidth="2.5" />
            <path d={`M${data.map((p,i)=>{const x=(i/(data.length-1))*950+25;const y=370-((p-low)/(high-low))*340;return (i===0?'M':'L')+x.toFixed(1)+','+y.toFixed(1)}).join(' ')} L947,370 L27,370 Z`} fill="url(#area)" />
          </svg>
        </div>
      </div>
      <div className="info-grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginTop:16}}>
        {[{l:'Harga Open',v:formatPrice(open)},{l:'Harga High',v:formatPrice(high),c:'var(--primary)'},{l:'Harga Low',v:formatPrice(low),c:'var(--danger)'},{l:'Volume Perdagangan',v:Math.floor(Math.random()*20000+8000).toLocaleString('id-ID')+' ton'}].map(m=>(<div key={m.l} style={{background:'#f8fafc',padding:16,borderRadius:12,textAlign:'center',cursor:'pointer',transition:'all .2s',border:'1px solid var(--border)'}}><div style={{fontSize:12,color:'var(--text-muted)',marginBottom:4}}>{m.l}</div><div style={{fontSize:22,fontWeight:700,color:m.c||'var(--text)'}}>{m.v}</div></div>))}
      </div>
    </div>
  </>);
}
