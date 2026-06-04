import { useParams } from 'react-router-dom';
export default function ArticlePage() { const { slug } = useParams(); return <div className="container" style={{ padding: '80px 20px' }}><h1 className="section-title">Artikel</h1><p className="section-sub">Artikel "{slug}" akan segera tersedia.</p></div>; }
