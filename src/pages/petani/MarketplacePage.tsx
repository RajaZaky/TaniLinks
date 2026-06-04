import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { formatPrice } from '../../config/constants';
import { useToast } from '../../hooks/useToast';
import { useCartStore } from '../../stores/cartStore';
import { ROUTES } from '../../config/routes';
import {
  fetchProductById,
  fetchMarketplaceProducts,
  fetchActiveCommodities,
} from '../../services/supabase/marketplace';

type Product = Awaited<ReturnType<typeof fetchProductById>>;
type ListProduct = Awaited<ReturnType<typeof fetchMarketplaceProducts>>[number];
type Commodity = { id: number; name: string; icon: string };

// ─── PRODUCT LISTING VIEW ──────────────────────────────────────────────────

function MarketplaceList() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const addItem = useCartStore((s) => s.addItem);
  const [products, setProducts] = useState<ListProduct[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [selectedCommodity, setSelectedCommodity] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActiveCommodities().then(setCommodities).catch(() => {});
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchMarketplaceProducts({
      search: search || undefined,
      commodityId: selectedCommodity ?? undefined,
      limit: 50,
    })
      .then(setProducts)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [search, selectedCommodity]);

  const handleAddToCart = (product: ListProduct, e: React.MouseEvent) => {
    e.stopPropagation();
    const commodity = product.commodities as unknown as { icon?: string } | null;
    addItem({
      productId: product.id,
      name: product.name,
      icon: commodity?.icon ?? '🌿',
      price: product.price,
      quantity: 1,
      location: product.location ?? '',
      freshness: product.freshness_score ?? 90,
    });
    showToast(`${product.name} ditambahkan ke keranjang`, 'success');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const heart = e.currentTarget.querySelector('i');
    if (heart?.classList.contains('far')) {
      heart.classList.remove('far'); heart.classList.add('fas');
      (heart as HTMLElement).style.color = '#ef4444';
      showToast('Ditambahkan ke wishlist', 'success');
    } else {
      heart?.classList.remove('fas'); heart?.classList.add('far');
      (heart as HTMLElement).style.color = '#94a3b8';
      showToast('Dihapus dari wishlist', 'info');
    }
  };

  return (
    <>
      <Topbar title="Marketplace" breadcrumb="Jual beli hasil" breadcrumbHighlight="pertanian">
        <button
          className="icon-btn"
          style={{ position: 'relative', width: 32, height: 32, borderRadius: '50%', border: 'none', background: 'var(--bg)', cursor: 'pointer' }}
          onClick={() => navigate('/petani/cart')}
        >
          <i className="fas fa-shopping-cart" />
        </button>
      </Topbar>

      <div className="page-content">
        {/* Search */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <i className="fas fa-search" style={{ color: 'var(--text-muted)', fontSize: 13 }} />
          <input
            type="text"
            placeholder="Cari hasil tani..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', flex: 1, fontSize: 13, fontFamily: 'var(--font)', background: 'transparent' }}
          />
        </div>

        {/* Categories */}
        {commodities.length > 0 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '2px 0 12px', scrollbarWidth: 'none' }}>
            <button
              onClick={() => setSelectedCommodity(null)}
              style={{
                flexShrink: 0, padding: '6px 14px', borderRadius: 14,
                border: `1px solid ${selectedCommodity === null ? 'var(--primary)' : 'var(--border)'}`,
                fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
                background: selectedCommodity === null ? 'var(--primary)' : '#fff',
                color: selectedCommodity === null ? '#fff' : 'var(--text)',
                fontFamily: 'var(--font)', transition: 'all .15s ease'
              }}
            >
              Semua
            </button>
            {commodities.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCommodity(selectedCommodity === cat.id ? null : cat.id)}
                style={{
                  flexShrink: 0, padding: '6px 14px', borderRadius: 14,
                  border: `1px solid ${selectedCommodity === cat.id ? 'var(--primary)' : 'var(--border)'}`,
                  fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
                  background: selectedCommodity === cat.id ? 'var(--primary)' : '#fff',
                  color: selectedCommodity === cat.id ? '#fff' : 'var(--text)',
                  fontFamily: 'var(--font)', transition: 'all .15s ease'
                }}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Promo Banner */}
        <div style={{ background: 'linear-gradient(135deg,#022c22,#047857)', borderRadius: 'var(--radius)', padding: 14, color: '#fff', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, opacity: .8, marginBottom: 2 }}>PANEN RAYA</div>
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 2 }}>Gratis Ongkir Se-Jawa</div>
            <div style={{ fontSize: 11, opacity: .7 }}>Min. belanja Rp 50.000</div>
          </div>
          <div style={{ fontSize: 32 }}>🚛</div>
        </div>

        {/* Sort & Count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{products.length} produk</span>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
            <div>Memuat produk...</div>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <i className="fas fa-box-open" style={{ fontSize: 40, color: '#cbd5e1', marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Tidak ada produk</div>
            <div style={{ fontSize: 13 }}>Coba kata kunci lain atau hapus filter.</div>
          </div>
        ) : (
          /* Product Grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8 }}>
            {products.map((p) => {
              const commodity = p.commodities as unknown as { icon?: string } | null;
              const seller = p.profiles as unknown as { full_name?: string } | null;
              const freshness = p.freshness_score ?? 90;
              return (
                <div
                  key={p.id}
                  onClick={() => navigate(`/petani/marketplace/${p.id}`)}
                  style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)', cursor: 'pointer', transition: 'all .15s ease' }}
                >
                  <div style={{ width: '100%', height: 110, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifycontent: 'center', justifyContent: 'center', fontSize: 42, position: 'relative' }}>
                    <div style={{ fontSize: 42 }}>{commodity?.icon ?? '🌿'}</div>
                    <span
                      onClick={handleWishlist}
                      style={{ position: 'absolute', top: 6, right: 6, width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#94a3b8', cursor: 'pointer', zIndex: 2, transition: 'all .15s ease' }}
                    >
                      <i className="far fa-heart" />
                    </span>
                    <span style={{ position: 'absolute', top: 6, left: 6, background: freshness >= 85 ? 'var(--primary)' : 'var(--danger)', color: '#fff', fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                      {freshness}% Fresh
                    </span>
                  </div>
                  <div style={{ padding: '8px 10px 10px' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.3, marginBottom: 3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      <i className="fas fa-user" style={{ marginRight: 3, fontSize: 9 }} />
                      {seller?.full_name ?? 'Petani'}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>
                      {formatPrice(p.price)}
                      <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>/kg</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3, fontSize: 10, color: 'var(--text-muted)' }}>
                      <span style={{ color: '#f59e0b' }}><i className="fas fa-star" /> {p.rating?.toFixed(1) ?? '4.8'}</span>
                      <span>Terjual {p.sold_count ?? 0}</span>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                      <i className="fas fa-map-marker-alt" style={{ fontSize: 10 }} /> {p.location ?? ''}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Cart FAB */}
        <button
          onClick={() => navigate('/petani/cart')}
          style={{ position: 'fixed', bottom: 80, right: 12, zIndex: 250, width: 44, height: 44, borderRadius: '50%', background: 'var(--primary)', color: '#fff', border: 'none', fontSize: 18, cursor: 'pointer', boxShadow: '0 2px 12px rgba(5,150,105,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s ease' }}
        >
          <i className="fas fa-shopping-cart" />
        </button>
      </div>
    </>
  );
}

// ─── PRODUCT DETAIL VIEW ──────────────────────────────────────────────────

function ProductDetail({ productId }: { productId: string }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<ListProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setQuantity(1);
    fetchProductById(productId)
      .then((p) => {
        setProduct(p);
        const commodityId = (p.commodities as unknown as { id?: number } | null)?.id;
        return fetchMarketplaceProducts({ commodityId, limit: 7 });
      })
      .then((items) => setRelated(items.filter((i) => i.id !== productId)))
      .catch(() => navigate(ROUTES.PETANI_MARKETPLACE))
      .finally(() => setIsLoading(false));
  }, [productId]);

  if (isLoading || !product) {
    return (
      <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, marginBottom: 12, display: 'block' }} />
          Memuat produk...
        </div>
      </div>
    );
  }

  const commodity = product.commodities as unknown as { icon?: string; name?: string } | null;
  const seller = product.profiles as unknown as { full_name?: string; location_province?: string; location_city?: string; identity_verified?: boolean } | null;
  const freshness = product.freshness_score ?? 90;

  const handleBuy = () => {
    addItem({
      productId: product.id,
      name: product.name,
      icon: commodity?.icon ?? '🌿',
      price: product.price,
      quantity,
      location: product.location ?? '',
      freshness: product.freshness_score ?? 90,
    });
    showToast(`${product.name} ditambahkan ke keranjang`, 'success');
    navigate('/petani/cart');
  };

  return (
    <div className="page-content">
      <button
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(ROUTES.PETANI_MARKETPLACE)}
        style={{ marginBottom: 12, fontSize: 12 }}
      >
        <i className="fas fa-arrow-left" style={{ marginRight: 6 }} /> Marketplace
      </button>

      {/* Hero */}
      <div style={{
        width: '100%', height: 220,
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12, position: 'relative', border: '1px solid #bbf7d0',
      }}>
        <div style={{ fontSize: 80, opacity: 0.2, position: 'absolute' }}>{commodity?.icon ?? '🌿'}</div>
        <div style={{ fontSize: 64, position: 'relative', zIndex: 1 }}>{commodity?.icon ?? '🌿'}</div>
        <div style={{
          position: 'absolute', top: 12, left: 12,
          background: freshness >= 90 ? '#d1fae5' : freshness >= 70 ? '#fef3c7' : '#fee2e2',
          color: freshness >= 90 ? '#065f46' : freshness >= 70 ? '#92400e' : '#991b1b',
          padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
        }}>
          <i className="fas fa-leaf" style={{ fontSize: 10, marginRight: 4 }} />FreshScore {freshness}
        </div>
        <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(255,255,255,.9)', padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
          Stok: {product.stock_kg} kg
        </div>
      </div>

      {/* Info */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5, color: 'var(--primary)', marginBottom: 2 }}>
              {commodity?.name ?? 'Komoditas'}
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0, lineHeight: 1.3 }}>{product.name}</h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(product.price)}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>/kg</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <span style={{ color: '#f59e0b', fontSize: 13 }}>{'★'.repeat(Math.min(5, Math.floor(product.rating ?? 4)))}</span>
          <span style={{ fontWeight: 700, fontSize: 13 }}>{(product.rating ?? 0).toFixed(1)}</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>· {product.sold_count ?? 0} terjual</span>
        </div>

        {product.description && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 10 }}>{product.description}</p>
        )}

        {seller && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#d1fae5', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15, flexShrink: 0 }}>
              {seller.full_name?.charAt(0) ?? 'P'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>
                {seller.full_name}
                {seller.identity_verified && <i className="fas fa-check-circle" style={{ color: '#059669', fontSize: 11, marginLeft: 4 }} />}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {[seller.location_city, seller.location_province].filter(Boolean).join(', ') || product.location || '-'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Purchase */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>Jumlah (kg)</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', fontSize: 14, cursor: 'pointer', opacity: quantity <= 1 ? 0.4 : 1 }}>−</button>
          <span style={{ fontSize: 20, fontWeight: 800, minWidth: 36, textAlign: 'center' }}>{quantity}</span>
          <button onClick={() => setQuantity(Math.min(product.stock_kg, quantity + 1))} style={{ width: 34, height: 34, borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 14, cursor: 'pointer' }}>+</button>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>Maks {product.stock_kg} kg</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#ecfdf5', borderRadius: 10, border: '1px solid #a7f3d0', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(product.price * quantity)}</div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'flex-end' }}>
            {quantity} kg × {formatPrice(product.price)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setShowChat(!showChat)} style={{ flex: 1, padding: '11px', borderRadius: 10, border: '2px solid var(--primary)', background: '#fff', color: 'var(--primary)', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <i className="fas fa-comments" /> Chat
          </button>
          <button onClick={handleBuy} style={{ flex: 2, padding: '11px', borderRadius: 10, border: 'none', background: 'var(--primary)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <i className="fas fa-shopping-cart" style={{ marginRight: 6 }} />Beli Sekarang
          </button>
        </div>
      </div>

      {showChat && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Chat dengan {seller?.full_name ?? 'Petani'}</span>
            <button onClick={() => setShowChat(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><i className="fas fa-times" /></button>
          </div>
          <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 10, minHeight: 80 }}>
            <div style={{ alignSelf: 'flex-start', background: '#f1f5f9', padding: '8px 12px', borderRadius: '12px 12px 12px 4px', display: 'inline-block', fontSize: 12 }}>
              Halo! Ada yang bisa saya bantu tentang {product.name}?
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input type="text" placeholder="Ketik pesan..." onClick={() => showToast('Fitur chat segera hadir', 'info')} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 20, fontSize: 12, outline: 'none' }} readOnly />
            <button onClick={() => showToast('Fitur chat segera hadir', 'info')} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'var(--primary)', color: '#fff', cursor: 'pointer' }}>
              <i className="fas fa-paper-plane" style={{ fontSize: 11 }} />
            </button>
          </div>
        </div>
      )}

      {/* FreshScore bar */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
          <i className="fas fa-leaf" style={{ color: '#059669', marginRight: 6 }} />FreshScore
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 8, background: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${freshness}%`, height: '100%', borderRadius: 4, background: freshness >= 90 ? '#059669' : freshness >= 70 ? '#d97706' : '#dc2626' }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 16, color: freshness >= 90 ? '#059669' : '#d97706' }}>{freshness}</span>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-thumbs-up" style={{ color: 'var(--primary)', marginRight: 8, fontSize: 14 }} />Produk Serupa</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
            {related.slice(0, 6).map((rec) => {
              const recC = rec.commodities as unknown as { icon?: string } | null;
              return (
                <div key={rec.id} onClick={() => navigate(`/petani/marketplace/${rec.id}`)} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: 10, cursor: 'pointer', textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 4 }}>{recC?.icon ?? '🌿'}</div>
                  <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 2 }}>{rec.name}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)' }}>{formatPrice(rec.price)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────

export default function MarketplacePage() {
  const { productId } = useParams<{ productId: string }>();

  if (productId) {
    return <ProductDetail productId={productId} />;
  }
  return <MarketplaceList />;
}
