import { useQuery } from '@tanstack/react-query';
import {
  isMLCommodity,
  getPrices30Days,
  getPrices12Months,
  getProvincesMapData,
  getForecasts,
  computeLatestStats,
  type PricePoint,
  type ProvinceData,
  type ForecastResult,
} from '../services/supabase/commodityPrices';

const STALE_TIME = 5 * 60 * 1000; // 5 minutes

export interface CommodityChartData {
  isML: boolean;
  prices30d: PricePoint[];
  prices12m: PricePoint[];
  mapData: ProvinceData[];
  forecasts: ForecastResult | null;
  latestPrice: number;
  dailyChange: number;
  isLoading: boolean;
}

export function useCommodityChartData(commodity: string, province: string = 'Jawa Tengah'): CommodityChartData {
  const enabled = isMLCommodity(commodity) && commodity.length > 0;

  const q30d = useQuery({
    queryKey: ['prices30d', province, commodity],
    queryFn: () => getPrices30Days(province, commodity),
    enabled,
    staleTime: STALE_TIME,
  });

  const q12m = useQuery({
    queryKey: ['prices12m', province, commodity],
    queryFn: () => getPrices12Months(province, commodity),
    enabled,
    staleTime: STALE_TIME,
  });

  const qMap = useQuery({
    queryKey: ['mapData', commodity],
    queryFn: () => getProvincesMapData(commodity),
    enabled,
    staleTime: STALE_TIME,
  });

  const qForecasts = useQuery({
    queryKey: ['forecasts', province, commodity],
    queryFn: () => getForecasts(province, commodity),
    enabled,
    staleTime: STALE_TIME,
  });

  const prices30d = q30d.data ?? [];
  const { latestPrice, change: dailyChange } = computeLatestStats(prices30d);

  return {
    isML: enabled,
    prices30d,
    prices12m: q12m.data ?? [],
    mapData: qMap.data ?? [],
    forecasts: qForecasts.data ?? null,
    latestPrice,
    dailyChange,
    isLoading: enabled && (q30d.isLoading || q12m.isLoading || qMap.isLoading),
  };
}
