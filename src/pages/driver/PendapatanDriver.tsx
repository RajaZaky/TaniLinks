import { useState, useEffect } from 'react';
import { Topbar } from '../../components/layout/Topbar';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../config/supabase';

type Period = 'today' | 'week' | 'month';

interface ShipmentWithCost {
  delivered_at: string | null;
  orders: {
    shipping_cost: number;
  } | null;
}

export default function PendapatanDriver() {
  const user = useAuthStore((s) => s.user);
  const [period, setPeriod] = useState<Period>('week');
  const [shipments, setShipments] = useState<ShipmentWithCost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    const fetchEarnings = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('shipments')
          .select(`
            delivered_at,
            orders ( shipping_cost )
          `)
          .eq('driver_id', user.id)
          .eq('status', 'delivered');
        
        if (data) {
          setShipments(data as any[]);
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

    // Initialize days
    const hours = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
    today.days = hours.map((h) => ({ label: h, amount: 0 }));

    const daysOfWeek = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    week.days = daysOfWeek.map((d) => ({ label: d, amount: 0 }));

    const weeksOfMonth = ['M1', 'M2', 'M3', 'M4'];
    month.days = weeksOfMonth.map((w) => ({ label: w, amount: 0 }));

    shipments.forEach((s) => {
      if (!s.delivered_at) return;
      const date = new Date(s.delivered_at);
      const amount = s.orders?.shipping_cost ?? 0;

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
        month.days[3 - weekIdx].amount += amount; // newest is M4
      }
    });

    today.avg = today.orders > 0 ? Math.round(today.total / today.orders) : 0;
    week.avg = week.orders > 0 ? Math.round(week.total / week.orders) : 0;
    month.avg = month.orders > 0 ? Math.round(month.total / month.orders) : 0;

    return { today, week, month };
  };

  if (isLoading) {
    return (
      <div className="page-content">
        <Topbar title="Pendapatan" breadcrumb="Driver · Pendapatan" />
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginBottom: 12 }} />
          <div>Memuat data pendapatan...</div>
        </div>
      </div>
    );
  }

  const processed = getProcessedData();
  const data = processed[period];
  const maxAmount = Math.max(...data.days.map((d) => d.amount));

  return (
    <div className="page-content">
      <Topbar title="Pendapatan" breadcrumb="Driver · Pendapatan" />

      {/* Period selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {([
          { key: 'today', label: 'Hari Ini' },
          { key: 'week', label: 'Minggu Ini' },
          { key: 'month', label: 'Bulan Ini' },
        ] as const).map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              border: period === p.key ? 'none' : '1px solid var(--border)',
              background: period === p.key ? 'var(--primary)' : 'var(--bg-card)',
              color: period === p.key ? '#fff' : 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total', value: `Rp ${(data.total).toLocaleString('id-ID')}`, color: '#059669' },
          { label: 'Order', value: data.orders.toString(), color: '#3b82f6' },
          { label: 'Rata-rata', value: `Rp ${(data.avg).toLocaleString('id-ID')}`, color: '#f59e0b' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: '14px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: stat.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16, color: 'var(--text)' }}>
          Grafik Pendapatan
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
          {data.days.map((d) => (
            <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: '100%', borderRadius: '4px 4px 0 0',
                background: d.amount > 0 ? 'var(--primary)' : 'var(--border)',
                height: maxAmount > 0 ? `${(d.amount / maxAmount) * 100}px` : '4px',
                minHeight: 4,
                transition: 'height 0.3s ease',
              }} />
              <div style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {d.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Withdraw section */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text)' }}>
          Saldo & Penarikan
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Saldo Tersedia</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#059669' }}>
              Rp {(data.total * 0.8).toLocaleString('id-ID')}
            </div>
          </div>
          <button style={{
            background: 'var(--primary)', color: '#fff', border: 'none',
            borderRadius: 10, padding: '10px 20px', fontSize: 13, fontWeight: 600,
            cursor: 'pointer',
          }}>
            Tarik Dana
          </button>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 12px', background: '#f8fafc', borderRadius: 8 }}>
          <i className="fas fa-info-circle" style={{ marginRight: 6, color: '#3b82f6' }} />
          Penarikan diproses dalam 1×24 jam ke rekening bank terdaftar
        </div>
      </div>
    </div>
  );
}
