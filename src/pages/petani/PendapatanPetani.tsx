import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../config/supabase';
import { formatPrice } from '../../config/constants';
import { useToast } from '../../hooks/useToast';

type Period = 'today' | 'week' | 'month';

interface OrderItemWithOrder {
  subtotal: number;
  created_at: string;
  orders: {
    status: string;
    created_at: string;
  } | null;
}

export default function PendapatanPetani() {
  const user = useAuthStore((s) => s.user);
  const { showToast } = useToast();
  const [period, setPeriod] = useState<Period>('week');
  const [orderItems, setOrderItems] = useState<OrderItemWithOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const fetchEarnings = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('order_items')
          .select(`
            subtotal,
            created_at,
            orders (
              status,
              created_at
            )
          `)
          .eq('seller_id', user.id);
        
        if (data) {
          // Filter to only include items belonging to completed orders ('selesai')
          const completed = (data as any[]).filter(
            (item) => item.orders?.status === 'selesai'
          );
          setOrderItems(completed);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEarnings();
  }, [user?.id]);

  // Process data dynamically
  const now = new Date();
  const getProcessedData = () => {
    const today = { total: 0, orders: 0, avg: 0, days: [] as { label: string; amount: number }[] };
    const week = { total: 0, orders: 0, avg: 0, days: [] as { label: string; amount: number }[] };
    const month = { total: 0, orders: 0, avg: 0, days: [] as { label: string; amount: number }[] };

    // Initialize periods
    const hours = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
    today.days = hours.map((h) => ({ label: h, amount: 0 }));

    const daysOfWeek = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    week.days = daysOfWeek.map((d) => ({ label: d, amount: 0 }));

    const weeksOfMonth = ['M1', 'M2', 'M3', 'M4'];
    month.days = weeksOfMonth.map((w) => ({ label: w, amount: 0 }));

    orderItems.forEach((item) => {
      const date = new Date(item.created_at);
      const amount = item.subtotal;

      // 1. Today
      const isToday = date.toDateString() === now.toDateString();
      if (isToday) {
        today.total += amount;
        today.orders += 1;
        const hour = date.getHours();
        let bucket = 0;
        if (hour >= 20) bucket = 6;
        else if (hour >= 18) bucket = 5;
        else if (hour >= 16) bucket = 4;
        else if (hour >= 14) bucket = 3;
        else if (hour >= 12) bucket = 2;
        else if (hour >= 10) bucket = 1;
        else bucket = 0;
        today.days[bucket].amount += amount;
      }

      // 2. Week (past 7 days)
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays <= 7) {
        week.total += amount;
        week.orders += 1;
        let dayIdx = date.getDay() - 1; // Mon=0, Tue=1... Sun=-1
        if (dayIdx === -1) dayIdx = 6;
        if (dayIdx >= 0 && dayIdx < 7) {
          week.days[dayIdx].amount += amount;
        }
      }

      // 3. Month (past 30 days)
      if (diffDays <= 30) {
        month.total += amount;
        month.orders += 1;
        const weekIdx = Math.min(3, Math.floor((diffDays - 1) / 7));
        month.days[3 - weekIdx].amount += amount;
      }
    });

    today.avg = today.orders > 0 ? Math.round(today.total / today.orders) : 0;
    week.avg = week.orders > 0 ? Math.round(week.total / week.orders) : 0;
    month.avg = month.orders > 0 ? Math.round(month.total / month.orders) : 0;

    return { today, week, month };
  };

  const processed = getProcessedData();
  const currentData = processed[period];

  // Helper for max bar height scale
  const maxAmount = Math.max(1, ...currentData.days.map((d) => d.amount));

  const handleWithdraw = () => {
    if (processed.month.total <= 0) {
      showToast('Belum ada saldo pendapatan untuk ditarik.', 'info');
      return;
    }
    showToast('Permintaan penarikan dana berhasil diajukan!', 'success');
  };

  if (isLoading) {
    return (
      <div className="page-content">
        <Topbar title="Pendapatan" breadcrumb="Petani · Pendapatan" />
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat data pendapatan...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <Topbar title="Pendapatan Toko" breadcrumb="Petani · Pendapatan" />

      {/* Selector Period */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {(['today', 'week', 'month'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            style={{
              flex: 1, padding: '10px 0', borderRadius: 10, border: 'none',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              background: period === p ? 'var(--primary)' : 'var(--bg-card)',
              color: period === p ? '#fff' : 'var(--text-muted)',
              boxShadow: period === p ? '0 2px 8px rgba(5,150,105,0.2)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {p === 'today' ? 'Hari Ini' : p === 'week' ? 'Minggu Ini' : 'Bulan Ini'}
          </button>
        ))}
      </div>

      {/* Main Wallet Card */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #065f46, #047857)',
        color: '#fff', border: 'none', padding: 20, position: 'relative',
        overflow: 'hidden', marginBottom: 16
      }}>
        {/* Background decorative circles */}
        <div style={{ position: 'absolute', right: -30, top: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', right: 20, bottom: -50, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

        <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Total Pendapatan Bersih</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 14 }}>
          {formatPrice(currentData.total)}
        </div>

        <div style={{ display: 'flex', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 14, gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 2 }}>Transaksi Sukses</div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{currentData.orders} pesanan</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 2 }}>Rata-rata/Item</div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{formatPrice(currentData.avg)}</div>
          </div>
        </div>
      </div>

      {/* Chart Card */}
      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <h4 style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 700 }}>Grafik Penjualan</h4>
        
        {/* Bar charts container */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
          height: 120, padding: '0 10px', position: 'relative',
          borderBottom: '1px solid var(--border)'
        }}>
          {currentData.days.map((d, index) => {
            const pct = (d.amount / maxAmount) * 100;
            return (
              <div key={index} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                flex: 1, height: '100%', justifyContent: 'flex-end'
              }}>
                {/* Tooltip on top of bar */}
                {d.amount > 0 && (
                  <span style={{
                    fontSize: 8, fontWeight: 700, color: 'var(--primary)',
                    marginBottom: 4, transform: 'scale(0.85)'
                  }}>
                    {d.amount >= 1000 ? `${(d.amount/1000).toFixed(0)}k` : d.amount}
                  </span>
                )}
                
                {/* Bar */}
                <div style={{
                  width: 14, height: `${Math.max(4, pct)}%`,
                  background: d.amount > 0 ? 'var(--primary)' : 'rgba(5,150,105,0.1)',
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.4s ease-out',
                }} />
                
                {/* Label */}
                <span style={{
                  fontSize: 10, color: 'var(--text-muted)',
                  marginTop: 6, transform: 'scale(0.9)', whiteSpace: 'nowrap'
                }}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action / Withdrawal Card */}
      <div className="card" style={{ padding: 16 }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700 }}>Penarikan Saldo</h4>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Saldo Tersedia</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>
              {formatPrice(processed.month.total)}
            </div>
          </div>
          <button
            onClick={handleWithdraw}
            style={{
              background: 'var(--primary)', color: '#fff', border: 'none',
              borderRadius: 8, padding: '10px 20px', fontSize: 13,
              fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(5,150,105,0.2)'
            }}
          >
            Tarik Dana
          </button>
        </div>

        <div style={{
          padding: 10, background: 'var(--bg)', borderRadius: 8,
          fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 8, alignItems: 'center'
        }}>
          <i className="fas fa-info-circle" style={{ color: 'var(--primary)' }} />
          <span>Dana dikirim langsung ke rekening bank terdaftar Anda dalam 1×24 jam.</span>
        </div>
      </div>
    </div>
  );
}
