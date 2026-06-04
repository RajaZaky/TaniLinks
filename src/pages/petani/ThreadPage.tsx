import { useState } from 'react'; import { useNavigate, useParams } from 'react-router-dom'; import { useToast } from '../../hooks/useToast';
const threadData: Record<number,{title:string,content:string,user:string,avatar:string,avatarBg:string,loc:string,time:string,catLabel:string,catColor:string,upvotes:number,replies:{user:string,avatar:string,avatarBg:string,loc:string,time:string,text:string,likes:number}[]}> = {
1:{title:'Harga cabai di Jogja turun drastis, kenapa?',content:'Baru saja cek pasar induk di Jogja pagi ini. Harga cabai merah keriting turun drastis dari Rp 38.000/kg ke Rp 28.500/kg dalam seminggu terakhir.\n\nBeberapa pengepul bilang ini karena panen raya di Jawa Tengah dan Jawa Timur. Tapi ada juga yg curiga ada stok impor yg baru masuk.\n\nAda yg bisa konfirmasi atau kasih info lebih lanjut? Pengaruhnya lumayan besar buat petani kecil seperti saya.',user:'Pak Budi',avatar:'PB',avatarBg:'#059669',loc:'Jawa Tengah',time:'12 menit lalu',catLabel:'Harga Pasar',catColor:'#059669',upvotes:24,replies:[{user:'Bu Ani',avatar:'BA',avatarBg:'#2563eb',loc:'Jawa Barat',time:'5 menit lalu',text:'Betul pak. Saya di Bandung juga ngalamin hal sama. Cabai keriting turun jadi Rp 27.000 di pasar induk.',likes:8},{user:'Haji Rahmat',avatar:'HR',avatarBg:'#d97706',loc:'Sumatera Utara',time:'3 menit lalu',text:'Di Medan malah masih stabil Rp 32.000. Mungkin efeknya belum sampe sini.',likes:5},{user:'Agus Tekno',avatar:'AT',avatarBg:'#0891b2',loc:'Jakarta',time:'1 menit lalu',text:'Coba cek fitur Market Map di app TaniLink. Di situ keliatan harga per provinsi real-time.',likes:12}]}
};
[2,3,4,5,6,7,8].forEach(id=>{threadData[id]={title:'Diskusi Komunitas',content:'Diskusi lengkap akan segera hadir dengan fitur forum penuh.',user:'User Forum',avatar:'UF',avatarBg:'#64748b',loc:'Indonesia',time:'Baru saja',catLabel:'Umum',catColor:'#64748b',upvotes:10,replies:[{user:'Moderator',avatar:'MD',avatarBg:'#059669',loc:'TaniLink Team',time:'Baru saja',text:'Fitur forum lengkap sedang dikembangkan. Stay tuned!',likes:3}]}});

export default function ThreadPage() {
  const { threadId } = useParams(); const tid = parseInt(threadId||'1'); const thread = threadData[tid]||threadData[1];
  const [upvoted, setUpvoted] = useState(false); const [upvotes, setUpvotes] = useState(thread.upvotes);
  const [replyText, setReplyText] = useState(''); const [replies, setReplies] = useState(thread.replies||[]);
  const navigate = useNavigate(); const { showToast } = useToast();

  const toggleUpvote = () => { setUpvoted(!upvoted); setUpvotes(upvotes+(!upvoted?1:-1)); showToast(upvoted?'Upvote dibatalkan':'Upvote berhasil',upvoted?'info':'success'); };
  const postReply = () => { if(!replyText.trim()) return; setReplies([...replies,{user:'Suparman',avatar:'SP',avatarBg:'var(--primary)',loc:'Jawa Tengah',time:'Baru saja',text:replyText,likes:0}]); setReplyText(''); showToast('Balasan terkirim','success'); };

  return (<>
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'#fff',borderBottom:'1px solid var(--border)',position:'sticky',top:0,zIndex:50}}>
      <button onClick={()=>navigate(-1)} style={{width:30,height:30,borderRadius:'50%',border:'none',background:'var(--bg)',cursor:'pointer',fontSize:14}}><i className="fas fa-arrow-left" /></button>
      <h3 style={{fontSize:14,fontWeight:700,flex:1}}>Diskusi</h3>
    </div>
    <div style={{padding:12}}>
      <div style={{marginBottom:16}}>
        <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
          <div style={{width:36,height:36,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,color:'#fff',background:thread.avatarBg}}>{thread.avatar}</div>
          <div style={{fontSize:11,color:'var(--text-muted)'}}><span style={{fontWeight:600,color:'var(--text)',fontSize:13,display:'block'}}>{thread.user}</span>{thread.loc} · {thread.time} · <span style={{padding:'1px 6px',borderRadius:6,fontWeight:600,fontSize:9,background:`${thread.catColor}15`,color:thread.catColor}}>{thread.catLabel}</span></div>
        </div>
        <div style={{fontSize:15,fontWeight:700,margin:'10px 0 6px',lineHeight:1.4}}>{thread.title}</div>
        <div style={{fontSize:13,lineHeight:1.7}}>{thread.content}</div>
        <div style={{display:'flex',gap:16,marginTop:10,paddingTop:10,borderTop:'1px solid var(--border)'}}>
          <button onClick={toggleUpvote} style={{border:'none',background:'none',fontSize:12,cursor:'pointer',display:'flex',alignItems:'center',gap:4,color:upvoted?'var(--primary)':'var(--text-muted)',fontFamily:'var(--font)',fontWeight:upvoted?600:400}}><i className="fas fa-arrow-up" /> {upvotes}</button>
          <button style={{border:'none',background:'none',fontSize:12,cursor:'pointer',color:'var(--text-muted)',fontFamily:'var(--font)'}} onClick={()=>document.getElementById('replyInput')?.focus()}><i className="fas fa-comment" /> {replies.length} balasan</button>
          <button style={{border:'none',background:'none',fontSize:12,cursor:'pointer',color:'var(--text-muted)',fontFamily:'var(--font)'}} onClick={()=>showToast('Tersimpan ke bookmark','success')}><i className="fas fa-bookmark" /> Simpan</button>
          <button style={{border:'none',background:'none',fontSize:12,cursor:'pointer',color:'var(--text-muted)',fontFamily:'var(--font)'}} onClick={()=>showToast('Link diskusi disalin','success')}><i className="fas fa-share-alt" /></button>
        </div>
      </div>
      <div><h4 style={{fontSize:13,fontWeight:700,marginBottom:12}}>Balasan</h4>
        {replies.map((r,i)=>(<div key={i} style={{display:'flex',gap:10,padding:'12px 0',borderBottom:'1px solid var(--border)'}}><div style={{width:28,height:28,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'#fff',background:r.avatarBg}}>{r.avatar}</div><div style={{flex:1,minWidth:0}}><div style={{fontSize:10,color:'var(--text-muted)',marginBottom:2}}><span style={{fontWeight:600,color:'var(--text)',fontSize:11}}>{r.user}</span> · {r.loc} · {r.time}</div><div style={{fontSize:12,lineHeight:1.6}}>{r.text}</div><div style={{display:'flex',gap:12,marginTop:4,fontSize:10,color:'var(--text-muted)'}}><span style={{cursor:'pointer'}} onClick={()=>showToast('Upvote berhasil','success')}><i className="fas fa-arrow-up" /> {r.likes}</span><span style={{cursor:'pointer'}} onClick={()=>document.getElementById('replyInput')?.focus()}><i className="fas fa-comment" /> Balas</span></div></div></div>))}
      </div>
    </div>
    <div style={{display:'flex',gap:8,padding:'10px 12px',background:'#fff',borderTop:'1px solid var(--border)',position:'sticky',bottom:0,alignItems:'flex-end'}}>
      <textarea id="replyInput" value={replyText} onChange={e=>{setReplyText(e.target.value);e.target.style.height='36px';e.target.style.height=e.target.scrollHeight+'px'}} placeholder="Tulis balasan..." rows={1} style={{flex:1,border:'1px solid var(--border)',borderRadius:20,padding:'8px 14px',fontSize:12,fontFamily:'var(--font)',outline:'none',resize:'none',height:36,maxHeight:80}} />
      <button onClick={postReply} style={{width:36,height:36,borderRadius:'50%',background:'var(--primary)',color:'#fff',border:'none',fontSize:14,cursor:'pointer',flexShrink:0}}><i className="fas fa-paper-plane" /></button>
    </div>
  </>);
}
