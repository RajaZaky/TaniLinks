import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { useCartStore } from '../../stores/cartStore';
import { ROUTES } from '../../config/routes';

const formatPrice = (v: number) => 'Rp ' + v.toLocaleString('id-ID');

export default function KeranjangBuyer() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  if (items.length === 0) {
    return (
      <div className="page-content">
        <Topbar title="Keranjang" breadcrumb="Belanja" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', textAlign: 'center' }}>
          <i className="fas fa-shopping-cart" style={{ fontSize: 56, color: '#cbd5e1', marginBottom: 20 }} />
          <h3 style={{ margin: '0 0 8px', color: 'var(--text)', fontSize: 18 }}>Keranjang Kosong</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
            Tambahkan komoditas dari marketplace untuk mulai berbelanja.
          </p>
          <button
            onClick={() => navigate(ROUTES.BUYER_MARKETPLACE)}
            style={{
              background: 'var(--primary)', color: '#fff', border: 'none',
              borderRadius: 10, padding: '12px 28px', fontSize: 14,
              fontWeight: 600, cursor: 'pointer',
            }}
          >
            Ke Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ paddingBottom: 120 }}>
      <Topbar title="Keranjang" breadcrumb={`${items.length} item`} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
        {items.map((item) => (
          <div key={item.productId} className="card" style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 10, background: '#f0fdf4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, flexShrink: 0,
              }}>
                {item.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                  <i className="fas fa-map-marker-alt" style={{ marginRight: 4, color: '#059669' }} />{item.location}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#059669' }}>
                  {formatPrice(item.price)}<span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>/kg</span>
                </div>
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: 4, fontSize: 14 }}
              >
                <i className="fas fa-trash" />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <button
                  onClick={() => updateQuantity(item.productId, -1)}
                  style={{ width: 32, height: 32, borderRadius: '8px 0 0 8px', border: '1px solid var(--border)', background: '#f8fafc', cursor: 'pointer', fontSize: 16 }}
                >−</button>
                <div style={{ width: 52, height: 32, border: '1px solid var(--border)', borderLeft: 'none', borderRight: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>
                  {item.quantity} kg
                </div>
                <button
                  onClick={() => updateQuantity(item.productId, 1)}
                  style={{ width: 32, height: 32, borderRadius: '0 8px 8px 0', border: '1px solid var(--border)', background: '#f8fafc', cursor: 'pointer', fontSize: 16 }}
                >+</button>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                {formatPrice(item.price * item.quantity)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="card" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
          <span style={{ color: 'var(--text-muted)' }}>Subtotal ({items.length} item)</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 10 }}>
          <span style={{ color: 'var(--text-muted)' }}>Ongkir</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Ditentukan di checkout</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700 }}>
          <span>Estimasi Total</span>
          <span style={{ color: '#059669' }}>{formatPrice(subtotal)}+</span>
        </div>
      </div>

      {/* CTA */}
      <div style={{ position: 'fixed', bottom: 60, left: 0, right: 0, padding: '12px 16px', background: '#fff', borderTop: '1px solid var(--border)', zIndex: 50 }}>
        <button
          onClick={() => navigate(ROUTES.BUYER_CHECKOUT)}
          style={{
            width: '100%', background: 'var(--primary)', color: '#fff',
            border: 'none', borderRadius: 12, padding: '14px',
            fontSize: 15, fontWeight: 700, cursor: 'pointer',
          }}
        >
          Checkout · {formatPrice(subtotal)}
        </button>
      </div>
    </div>
  );
}
