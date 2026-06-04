import { useState } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { BottomSheet } from '../../components/shared/BottomSheet';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const user = useAuthStore(s => s.user);
  const { logout: authLogout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [activeSheet, setActiveSheet] = useState<string | null>(null);

  const initials = user?.full_name?.charAt(0).toUpperCase() || '?';

  const logout = async () => {
    try {
      await authLogout();
      showToast('Anda telah keluar', 'success');
      navigate('/');
    } catch {
      showToast('Gagal keluar', 'error');
    }
  };


  return (
    <>
      <Topbar title="Profil" breadcrumb="Pengaturan" breadcrumbHighlight="akun" />

      <div className="page-content">
        {/* Profile Header */}
        <div style={{background:'linear-gradient(135deg,#022c22,#047857)',borderRadius:'var(--radius)',padding:'20px 16px',color:'#fff',textAlign:'center',marginBottom:12}}>
          <div style={{width:60,height:60,borderRadius:'50%',background:'rgba(255,255,255,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,fontWeight:800,margin:'0 auto 10px',border:'2px solid rgba(255,255,255,.25)'}}>{initials}</div>
          <div style={{fontSize:17,fontWeight:800,marginBottom:1}}>{user?.full_name || 'Petani'}</div>
          <div style={{fontSize:12,opacity:.7,marginBottom:4}}><i className="fas fa-seedling" style={{marginRight:4}} /> Petani · {user?.location_province || 'Jawa Tengah'}</div>
          <button className="btn btn-sm" onClick={()=>setActiveSheet('edit')} style={{background:'rgba(255,255,255,.15)',color:'#fff',border:'1px solid rgba(255,255,255,.2)',marginTop:6,fontSize:12}}><i className="fas fa-edit" /> Edit Profil</button>
          <div style={{display:'flex',justifyContent:'center',gap:24,marginTop:12}}>
            {[{v:'12',l:'Transaksi'},{v:'4.8',l:'Rating'},{v:'3',l:'Komoditas'},{v:'Rp 2,4M',l:'Omzet'}].map(s=>(<div key={s.l} style={{textAlign:'center'}}><div style={{fontSize:17,fontWeight:800}}>{s.v}</div><div style={{fontSize:10,opacity:.6}}>{s.l}</div></div>))}
          </div>
        </div>

        {/* Menu Sections */}
        {[
          { items: [
            { i:'fas fa-user-edit', c:'green', t:'Informasi Pribadi', s:'Nama, email, nomor telepon, alamat', a:()=>setActiveSheet('edit') },
            { i:'fas fa-id-card', c:'blue', t:'Verifikasi Identitas', s:'Verifikasi KTP & data diri', badge:'Baru', a:()=>setActiveSheet('verify') },
            { i:'fas fa-map-marker-alt', c:'red', t:'Lokasi Lahan', s:'Desa Sukamaju, Kec. Sukoharjo, Jawa Tengah', a:()=>setActiveSheet('location') },
            { i:'fas fa-wallet', c:'amber', t:'Rekening Bank', s:'2 rekening terdaftar', a:()=>setActiveSheet('bank') },
          ]},
          { items: [
            { i:'fas fa-calendar-alt', c:'green', t:'Riwayat Farm Planning', s:'3 rencana tanam tersimpan', a:()=>navigate('/petani/farm-planning') },
            { i:'fas fa-clipboard-check', c:'blue', t:'Check Center', s:'Fresh check & 8 pengiriman tercatat', a:()=>navigate('/petani/check') },
            { i:'fas fa-bell', c:'amber', t:'Pusat Notifikasi', s:'3 notifikasi belum dibaca', badge:'3', a:()=>showToast('Notifikasi akan segera hadir','info') },
          ]},
          { items: [
            { i:'fas fa-headset', c:'green', t:'Pusat Bantuan', s:'FAQ, kontak support, panduan', a:()=>showToast('Hubungi support@tanilink.id','info') },
            { i:'fas fa-shield-alt', c:'blue', t:'Kebijakan Privasi', s:'Baca kebijakan privasi platform', a:()=>showToast('Kebijakan privasi','info') },
          ]},
        ].map((section, si) => (
          <div key={si} style={{background:'var(--bg-card)',borderRadius:'var(--radius)',border:'1px solid var(--border)',overflow:'hidden',marginBottom:12}}>
            {section.items.map((item, ii) => (
              <div key={ii} onClick={item.a} style={{display:'flex',alignItems:'center',gap:12,padding:'13px 14px',cursor:'pointer',transition:'background .12s ease',borderBottom:ii<section.items.length-1?'1px solid var(--border)':'none'}}>
                <i className={item.i} style={{width:18,textAlign:'center',fontSize:16,color:`var(--${item.c==='green'?'primary':item.c==='blue'?'accent':item.c==='amber'?'secondary':'danger'})`}} />
                <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{item.t}</div><div style={{fontSize:11,color:'var(--text-muted)',marginTop:1}}>{item.s}</div></div>
                {item.badge && <span style={{background:'var(--danger)',color:'#fff',fontSize:10,padding:'1px 6px',borderRadius:8,fontWeight:600}}>{item.badge}</span>}
                <i className="fas fa-chevron-right" style={{fontSize:12,color:'var(--text-muted)'}} />
              </div>
            ))}
          </div>
        ))}

        {/* Logout */}
        <div style={{background:'var(--bg-card)',borderRadius:'var(--radius)',border:'1px solid var(--border)',overflow:'hidden',marginBottom:12}}>
          <div onClick={logout} style={{display:'flex',alignItems:'center',gap:12,padding:'13px 14px',cursor:'pointer'}}>
            <i className="fas fa-sign-out-alt" style={{width:18,textAlign:'center',fontSize:16,color:'var(--danger)'}} />
            <div style={{flex:1,color:'var(--danger)',fontWeight:600,fontSize:13}}>Keluar</div>
            <i className="fas fa-chevron-right" style={{fontSize:12,color:'var(--text-muted)'}} />
          </div>
        </div>

        <div style={{textAlign:'center',padding:12,fontSize:11,color:'var(--text-muted)'}}>TaniLink v1.0 · Dibangun untuk petani Indonesia</div>
      </div>

      {/* Bottom Sheets */}
      <BottomSheet isOpen={activeSheet==='edit'} onClose={()=>setActiveSheet(null)} title="Edit Profil">
        <div className="form-group"><label>Nama Lengkap</label><input type="text" defaultValue={user?.full_name} /></div>
        <div className="form-group"><label>Email</label><input type="email" defaultValue={user?.email} /></div>
        <div className="form-group"><label>Nomor Telepon</label><input type="tel" defaultValue={user?.phone||''} /></div>
        <div className="form-group"><label>Alamat</label><textarea rows={2} defaultValue={user?.location_full||''} /></div>
        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginTop:8}} onClick={()=>{setActiveSheet(null);showToast('Profil berhasil diperbarui!','success')}}>Simpan Perubahan</button>
      </BottomSheet>

      <BottomSheet isOpen={activeSheet==='verify'} onClose={()=>setActiveSheet(null)} title="Verifikasi Identitas" subtitle="Lengkapi data untuk meningkatkan kepercayaan">
        <div style={{background:'#f0fdf4',borderRadius:10,padding:12,marginBottom:12}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}><i className="fas fa-id-card" style={{fontSize:20,color:'#059669'}} /><div><strong style={{fontSize:13}}>Verifikasi KTP</strong><div style={{fontSize:10,color:'#64748b'}}>Belum diunggah</div></div></div>
          <button className="btn btn-primary btn-sm" onClick={()=>{setActiveSheet(null);showToast('Fitur upload KTP akan segera hadir')}}>Upload KTP</button>
        </div>
        <div style={{background:'#f8fafc',borderRadius:10,padding:12,marginBottom:12}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}><i className="fas fa-camera" style={{fontSize:20,color:'#3b82f6'}} /><div><strong style={{fontSize:13}}>Selfie dengan KTP</strong><div style={{fontSize:10,color:'#64748b'}}>Belum diunggah</div></div></div>
          <button className="btn btn-primary btn-sm" style={{background:'#3b82f6'}} onClick={()=>{setActiveSheet(null);showToast('Fitur selfie akan segera hadir')}}>Ambil Foto</button>
        </div>
      </BottomSheet>

      <BottomSheet isOpen={activeSheet==='location'} onClose={()=>setActiveSheet(null)} title="Lokasi Lahan" subtitle="Desa Sukamaju, Kec. Sukoharjo, Jawa Tengah">
        <div style={{background:'#f8fafc',borderRadius:10,padding:12,marginBottom:12}}>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}><i className="fas fa-map-marker-alt" style={{color:'#ef4444'}} /><span style={{fontSize:12}}>Koordinat: -7.5567, 110.8167</span></div>
          <div style={{background:'#e2e8f0',height:100,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',color:'#64748b',fontSize:12}}><i className="fas fa-map" /> Peta akan muncul</div>
        </div>
        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={()=>{setActiveSheet(null);showToast('Fitur edit lokasi akan segera hadir')}}>Ubah Lokasi</button>
      </BottomSheet>

      <BottomSheet isOpen={activeSheet==='bank'} onClose={()=>setActiveSheet(null)} title="Rekening Bank" subtitle="2 rekening terdaftar">
        <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:12}}>
          {[{b:'Bank BCA',n:'1234 5678 9012 3456',p:true},{b:'Bank BRI',n:'5678 1234 5678 9012',p:false}].map(bank=>(<div key={bank.b} style={{background:'var(--bg)',padding:12,borderRadius:10,display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div style={{fontWeight:600,fontSize:13}}>{bank.b}</div><div style={{fontSize:11,color:'var(--text-muted)'}}>{bank.n}</div></div>{bank.p?<span style={{color:'var(--primary)',fontSize:11}}>Utama</span>:<button className="btn btn-ghost btn-sm" onClick={()=>showToast('Atur sebagai utama')}>Jadikan Utama</button>}</div>))}
        </div>
        <button className="btn btn-outline" style={{width:'100%',justifyContent:'center'}} onClick={()=>showToast('Fitur tambah rekening akan segera hadir')}>+ Tambah Rekening</button>
      </BottomSheet>
    </>
  );
}
