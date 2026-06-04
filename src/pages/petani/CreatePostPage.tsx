import { useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { useToast } from '../../hooks/useToast';
export default function CreatePostPage() {
  const [title, setTitle] = useState(''); const [desc, setDesc] = useState(''); const [cat, setCat] = useState('logistik');
  const navigate = useNavigate(); const { showToast } = useToast();
  const cats = ['harga','distribusi','hama','panen','logistik','freshcheck','marketplace'];
  const labels: Record<string,string> = {harga:'Harga Pasar',distribusi:'Distribusi',hama:'Hama & Penyakit',panen:'Panen',logistik:'Logistik',freshcheck:'AI Fresh Check',marketplace:'Marketplace'};
  const submit = () => { if(!title.trim()){showToast('Judul harus diisi','warning');return} showToast('Diskusi berhasil diposting!','success'); setTimeout(()=>navigate('/petani/forum'),1200); };
  return (<>
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'#fff',borderBottom:'1px solid var(--border)'}}>
      <button onClick={()=>navigate(-1)} style={{width:30,height:30,borderRadius:'50%',border:'none',background:'var(--bg)',cursor:'pointer',fontSize:14}}><i className="fas fa-arrow-left" /></button>
      <h3 style={{fontSize:15,fontWeight:700,flex:1}}>Buat Diskusi</h3>
      <button onClick={submit} disabled={!title||!desc} style={{padding:'6px 16px',borderRadius:16,background:title&&desc?'var(--primary)':'#94a3b8',color:'#fff',border:'none',fontSize:12,fontWeight:600,cursor:title&&desc?'pointer':'default',fontFamily:'var(--font)'}}>Post</button>
    </div>
    <div style={{padding:16}}>
      <div className="form-group"><label>Judul Diskusi</label><input type="text" placeholder="Tulis judul diskusi..." value={title} onChange={e=>setTitle(e.target.value)} /></div>
      <div className="form-group"><label>Kategori</label><div style={{display:'flex',flexWrap:'wrap',gap:6}}>{cats.map(c=>(<button key={c} onClick={()=>setCat(c)} style={{padding:'6px 14px',borderRadius:14,border:`1px solid ${cat===c?'var(--primary)':'var(--border)'}`,fontSize:11,cursor:'pointer',background:cat===c?'var(--primary)':'#fff',color:cat===c?'#fff':'var(--text)',fontFamily:'var(--font)'}}>{labels[c]}</button>))}</div></div>
      <div className="form-group"><label>Deskripsi</label><textarea placeholder="Ceritakan detail diskusi Anda..." value={desc} onChange={e=>setDesc(e.target.value)} style={{minHeight:120,resize:'vertical',lineHeight:1.6}} /></div>
      <div className="form-group"><label>Foto (Opsional)</label><div onClick={()=>showToast('Upload foto akan segera hadir','info')} style={{border:'2px dashed var(--border)',borderRadius:8,padding:24,textAlign:'center',cursor:'pointer'}}><i className="fas fa-image" style={{fontSize:28,color:'var(--text-muted)',marginBottom:6,display:'block'}} /><span style={{fontSize:11,color:'var(--text-muted)'}}>Ketuk untuk upload foto</span></div></div>
      <div className="form-group"><label>Lokasi</label><div onClick={()=>showToast('Lokasi: Desa Sukamaju, Jawa Tengah','info')} style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px',background:'var(--bg)',borderRadius:6,fontSize:12,cursor:'pointer'}}><i className="fas fa-map-marker-alt" style={{color:'var(--danger)'}} />Desa Sukamaju, Kec. Sukoharjo, Jawa Tengah<i className="fas fa-chevron-right" style={{marginLeft:'auto',color:'var(--text-muted)',fontSize:12}} /></div></div>
    </div>
  </>);
}
