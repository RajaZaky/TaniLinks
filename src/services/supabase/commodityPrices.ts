import { supabase } from '../../config/supabase';

export const ML_COMMODITIES = ['Cabai Merah', 'Cabai Rawit', 'Bawang Merah', 'Bawang Putih'] as const;
export type MLCommodity = typeof ML_COMMODITIES[number];

export interface PricePoint {
  label: string;
  price: number;
}

export interface ProvinceData {
  name: string;
  price: number;
  change: number;
  demand: string;
  buyers: number;
}

export interface ForecastResult {
  latestPrice: number;
  forecast1m: number;
  forecast3m: number;
  forecast6m: number;
  change1m: number;
  change3m: number;
  change6m: number;
}

// ML CSV uses full names; React UI uses shortened names for two provinces
const DB_TO_REACT_PROVINCE: Record<string, string> = {
  'Kepulauan Bangka Belitung': 'Kep. Bangka Belitung',
  'Kepulauan Riau': 'Kep. Riau',
};
const REACT_TO_DB_PROVINCE: Record<string, string> = {
  'Kep. Bangka Belitung': 'Kepulauan Bangka Belitung',
  'Kep. Riau': 'Kepulauan Riau',
};

// Static buyers count per province (preserved from original UI)
const PROVINCE_BUYERS: Record<string, number> = {
  'Aceh': 5, 'Sumatera Utara': 8, 'Sumatera Barat': 6, 'Riau': 4,
  'Jambi': 3, 'Sumatera Selatan': 6, 'Bengkulu': 3, 'Lampung': 7,
  'Kep. Bangka Belitung': 2, 'Kep. Riau': 5, 'DKI Jakarta': 25,
  'Jawa Barat': 20, 'Jawa Tengah': 18, 'DI Yogyakarta': 12, 'Jawa Timur': 15,
  'Banten': 14, 'Bali': 11, 'Nusa Tenggara Barat': 5, 'Nusa Tenggara Timur': 3,
  'Kalimantan Barat': 5, 'Kalimantan Tengah': 4, 'Kalimantan Selatan': 6,
  'Kalimantan Timur': 4, 'Kalimantan Utara': 2, 'Sulawesi Utara': 5,
  'Sulawesi Tengah': 4, 'Sulawesi Selatan': 9, 'Sulawesi Tenggara': 3,
  'Gorontalo': 3, 'Sulawesi Barat': 2, 'Maluku': 4, 'Maluku Utara': 3,
  'Papua': 3, 'Papua Barat': 2,
};

export function isMLCommodity(name: string): boolean {
  return ML_COMMODITIES.includes(name as MLCommodity);
}

function toDbProvince(reactName: string): string {
  return REACT_TO_DB_PROVINCE[reactName] ?? reactName;
}

function toReactProvince(dbName: string): string {
  return DB_TO_REACT_PROVINCE[dbName] ?? dbName;
}

function formatDateLabel(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function formatMonthLabel(dateStr: string): string {
  const [year, month] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1);
  const mo = d.toLocaleDateString('id-ID', { month: 'short' });
  const yr = String(year).slice(-2);
  return `${mo} ${yr}`;
}

function deriveDemand(price: number, sortedPrices: number[]): string {
  const rank = sortedPrices.filter(p => p <= price).length;
  const pct = rank / sortedPrices.length;
  if (pct >= 0.85) return 'Sangat Tinggi';
  if (pct >= 0.65) return 'Tinggi';
  if (pct >= 0.35) return 'Sedang';
  return 'Rendah';
}

// Returns last 30 data points for the line chart's "30 hari" view
export async function getPrices30Days(province: string, commodity: string): Promise<PricePoint[]> {
  const { data, error } = await supabase
    .from('commodity_prices')
    .select('date, price')
    .eq('province', toDbProvince(province))
    .eq('commodity', commodity)
    .order('date', { ascending: false })
    .limit(30);

  if (error || !data || data.length === 0) return [];
  return [...data].reverse().map(row => ({
    label: formatDateLabel(row.date),
    price: Math.round(row.price),
  }));
}

// Returns monthly averages for the last 12 months
export async function getPrices12Months(province: string, commodity: string): Promise<PricePoint[]> {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 13); // 13 months back for safety
  const cutoffStr = cutoff.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('commodity_prices')
    .select('date, price')
    .eq('province', toDbProvince(province))
    .eq('commodity', commodity)
    .gte('date', cutoffStr)
    .order('date', { ascending: true });

  if (error || !data || data.length === 0) return [];

  // Aggregate by month
  const monthMap = new Map<string, { sum: number; count: number }>();
  for (const row of data) {
    const key = row.date.slice(0, 7); // "YYYY-MM"
    const prev = monthMap.get(key) ?? { sum: 0, count: 0 };
    monthMap.set(key, { sum: prev.sum + row.price, count: prev.count + 1 });
  }

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([key, { sum, count }]) => ({
      label: formatMonthLabel(key + '-01'),
      price: Math.round(sum / count),
    }));
}

// Returns latest price + change% from the most recent 30-day data
export function computeLatestStats(prices30d: PricePoint[]): { latestPrice: number; change: number } {
  if (prices30d.length === 0) return { latestPrice: 0, change: 0 };
  const latest = prices30d[prices30d.length - 1].price;
  const prev = prices30d.length > 1 ? prices30d[prices30d.length - 2].price : latest;
  const change = prev > 0 ? parseFloat(((latest - prev) / prev * 100).toFixed(1)) : 0;
  return { latestPrice: latest, change };
}

// Returns all 34 provinces' latest prices for the map / province table
export async function getProvincesMapData(commodity: string): Promise<ProvinceData[]> {
  const { data, error } = await supabase
    .from('commodity_prices')
    .select('province, date, price')
    .eq('commodity', commodity)
    .order('date', { ascending: false })
    .limit(500); // ~500 records covers latest + several prior per province

  if (error || !data || data.length === 0) return [];

  // Group by province, collect all prices (already sorted desc by date)
  const provinceMap = new Map<string, { latest: number; prev: number | null }>();
  for (const row of data) {
    const existing = provinceMap.get(row.province);
    if (!existing) {
      provinceMap.set(row.province, { latest: row.price, prev: null });
    } else if (existing.prev === null) {
      provinceMap.get(row.province)!.prev = row.price;
    }
  }

  const allPrices = Array.from(provinceMap.values()).map(v => v.latest).sort((a, b) => a - b);

  return Array.from(provinceMap.entries()).map(([dbProvince, { latest, prev }]) => {
    const reactName = toReactProvince(dbProvince);
    const change = prev ? parseFloat(((latest - prev) / prev * 100).toFixed(1)) : 0;
    return {
      name: reactName,
      price: Math.round(latest),
      change,
      demand: deriveDemand(latest, allPrices),
      buyers: PROVINCE_BUYERS[reactName] ?? 3,
    };
  });
}

// Returns 1m/3m/6m forecast values and their % change vs latest price
export async function getForecasts(province: string, commodity: string): Promise<ForecastResult | null> {
  const [forecastRes, latestRes] = await Promise.all([
    supabase
      .from('commodity_forecasts')
      .select('horizon_months, predicted_price')
      .eq('province', toDbProvince(province))
      .eq('commodity', commodity)
      .order('generated_at', { ascending: false })
      .limit(3),
    supabase
      .from('commodity_prices')
      .select('price')
      .eq('province', toDbProvince(province))
      .eq('commodity', commodity)
      .order('date', { ascending: false })
      .limit(1),
  ]);

  if (forecastRes.error || !forecastRes.data || forecastRes.data.length === 0) return null;
  if (latestRes.error || !latestRes.data || latestRes.data.length === 0) return null;

  const latestPrice = latestRes.data[0].price;
  const byHorizon = new Map<number, number>();
  for (const row of forecastRes.data) {
    byHorizon.set(row.horizon_months, row.predicted_price);
  }

  const forecast1m = byHorizon.get(1) ?? latestPrice;
  const forecast3m = byHorizon.get(3) ?? latestPrice;
  const forecast6m = byHorizon.get(6) ?? latestPrice;
  const pct = (f: number) => parseFloat(((f - latestPrice) / latestPrice * 100).toFixed(1));

  return {
    latestPrice: Math.round(latestPrice),
    forecast1m: Math.round(forecast1m),
    forecast3m: Math.round(forecast3m),
    forecast6m: Math.round(forecast6m),
    change1m: pct(forecast1m),
    change3m: pct(forecast3m),
    change6m: pct(forecast6m),
  };
}
