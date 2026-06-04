import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../config/constants';

export default function CartPage() {
  const [items, setItems] = useState([
    { id:1, name:'Cabai Merah Keriting', icon:'🌶️', price:28500, qty:2, location:'Jawa Tengah', freshness:92 },
    { id:2, name:'Bawang Merah Brebes', icon:'🧅', price:18200, qty:1, location:'Jawa Tengah', freshness:88 },
    { id:6, name:'Tomat Hidroponik', icon:'🍅', price:11200, qty:3, location:'Jawa Barat', freshness:78 },
  ]);
  const navigate = useNavigate();

  const updateQty = (i: number, delta: number) => setItems(prev => prev.map((item, idx) => idx===i ? {...item, qty:Math.max(1,item.qty+delta)} : item));
  const subtotal = items.reduce((s,i)=>s+i.price*i.qty,0);
  const shipping = 18000;
  const itemCount = items.reduce((s,i)=>s+i.qty,0);

  return (
    <>
      <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 16px',background:'#fff',borderBottom:'1px solid var(--border)'}}>
        <button onClick={()=>navigate('/petani/marketplace')} style={{width:30,height:30,borderRadius:'50%',border:'none',background:'var(--bg)',cursor:'pointer',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center'}}><i className="fas fa-arrow-left" /></button>
        <h3 style={{fontSize:15,fontWeight:700,flex:1}}>Keranjang</h3>
        <span style={{fontSize:12,color:'var(--text-muted)'}}>{itemCount} item</span>
      </div>

      <div style={{padding:'12px 16px'}}>
        {items.map((item,i) => (
          <div key={item.id} style={{display:'flex',gap:12,padding:'12px 0',borderBottom:'1px solid var(--border)',alignItems:'center'}}>
            <div style={{width:60,height:60,background:'var(--bg)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,flexShrink:0}}>{item.icon}</div>
            <div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:600,lineHeight:1.3}}>{item.name}</div><div style={{fontSize:10,color:'var(--text-muted)',marginTop:1}}>{item.location} · Freshness {item.freshness}%</div><div style={{fontSize:14,fontWeight:700,color:'var(--primary)',marginTop:4}}>{formatPrice(item.price * item.qty)}</div></div>
            <div style={{display:'flex',alignItems:'center',flexShrink:0}}>
              <button onClick={()=>updateQty(i,-1)} style={{width:28,height:28,border:'1px solid var(--border)',borderRadius:'6px 0 0 6px',background:'#fff',fontSize:16,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>−</button>
              <span style={{width:32,height:28,borderTop:'1px solid var(--border)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:600}}>{item.qty}</span>
              <button onClick={()=>updateQty(i,1)} style={{width:28,height:28,border:'1px solid var(--border)',borderRadius:'0 6px 6px 0',background:'#fff',fontSize:16,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>+</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{display:'flex',alignItems:'center',gap:8,background:'#f0fdf4',border:'1px solid #86efac',margin:'0 16px',padding:'10px 12px',borderRadius:8,fontSize:11}}>
        <i className="fas fa-shield-alt" style={{color:'var(--primary)',fontSize:16}} />
        <div><strong>Freshness Protection</strong><br />Cold-chain direkomendasikan. Estimasi kesegaran saat tiba: 85-92%</div>
      </div>

      <div style={{padding:16}}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:13,padding:'4px 0'}}><span>Subtotal ({itemCount} item)</span><span>{formatPrice(subtotal)}</span></div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:13,padding:'4px 0'}}><span>Ongkos Kirim</span><span style={{color:'var(--primary)'}}>Estimasi {formatPrice(shipping)}</span></div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:13,padding:'4px 0'}}><span>Freshness Guarantee</span><span style={{color:'var(--primary)'}}>Gratis</span></div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:16,fontWeight:800,borderTop:'1px solid var(--border)',marginTop:6,paddingTop:8}}><span>Total</span><span style={{color:'var(--primary)'}}>{formatPrice(subtotal+shipping)}</span></div>
      </div>

      <div style={{position:'sticky',bottom:0,background:'#fff',borderTop:'1px solid var(--border)',padding:'10px 16px'}}>
        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:12,fontSize:14}} onClick={()=>navigate('/petani/checkout')}>Checkout</button>
      </div>
    </>
  );
}
