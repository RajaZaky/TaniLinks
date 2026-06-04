import { supabase } from '../../config/supabase';

interface FetchProductsOptions {
  limit?: number;
  commodityId?: number;
  search?: string;
  sellerId?: string;
  /** Filter by locality: 'local' = same province, 'national' = other provinces, 'all' = no filter */
  scope?: 'local' | 'national' | 'all';
  /** User's province for locality filter */
  userProvince?: string;
}

export async function fetchMarketplaceProducts(options: FetchProductsOptions = {}) {
  const { limit = 60, commodityId, search, sellerId, scope = 'all', userProvince } = options;

  let query = supabase
    .from('products')
    .select(`
      id,
      name,
      description,
      icon,
      price,
      unit,
      stock_kg,
      location,
      pickup_lat,
      pickup_lng,
      rating,
      sold_count,
      freshness_score,
      created_at,
      seller_id,
      commodities (
        id,
        name,
        icon,
        category
      ),
      profiles!seller_id (
        full_name,
        location_province,
        location_city
      )
    `)
    .eq('is_active', true)
    .gt('stock_kg', 0)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (commodityId) query = query.eq('commodity_id', commodityId);
  if (sellerId) query = query.eq('seller_id', sellerId);
  if (search) query = query.ilike('name', `%${search}%`);

  const { data, error } = await query;
  if (error) throw error;

  let results = data ?? [];

  // Apply locality filtering/sorting
  if (userProvince && scope !== 'all') {
    if (scope === 'local') {
      results = results.filter((p) => {
        const seller = (p as any)['profiles!seller_id'] as { location_province?: string } | null;
        return seller?.location_province === userProvince;
      });
    } else if (scope === 'national') {
      results = results.filter((p) => {
        const seller = (p as any)['profiles!seller_id'] as { location_province?: string } | null;
        return seller?.location_province !== userProvince;
      });
    }
  } else if (userProvince && scope === 'all') {
    // Soft-sort: local first, then national
    const local = results.filter((p) => {
      const seller = (p as any)['profiles!seller_id'] as { location_province?: string } | null;
      return seller?.location_province === userProvince;
    });
    const national = results.filter((p) => {
      const seller = (p as any)['profiles!seller_id'] as { location_province?: string } | null;
      return seller?.location_province !== userProvince;
    });
    results = [...local, ...national];
  }

  return results;
}

export async function fetchProductById(productId: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      name,
      description,
      icon,
      price,
      unit,
      stock_kg,
      location,
      pickup_lat,
      pickup_lng,
      rating,
      sold_count,
      freshness_score,
      created_at,
      seller_id,
      commodities (
        id,
        name,
        icon,
        category
      ),
      profiles!seller_id (
        id,
        full_name,
        location_province,
        location_city
      )
    `)
    .eq('id', productId)
    .eq('is_active', true)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchActiveCommodities() {
  try {
    const { data, error } = await supabase
      .from('commodities')
      .select('id, name, icon, category')
      .order('id');

    if (error) throw error;
    if (data && data.length > 0) return data;
  } catch (err) {
    console.error('Failed to fetch active commodities, using fallback:', err);
  }

  return [
    { id: 1, name: 'Sayuran', icon: '🥬', category: 'sayuran' },
    { id: 2, name: 'Biji-bijian', icon: '🌾', category: 'biji' },
    { id: 3, name: 'Buah-buahan', icon: '🥭', category: 'buah' },
    { id: 4, name: 'Umbi-umbian', icon: '🥔', category: 'umbi' },
    { id: 5, name: 'Rempah-rempah', icon: '🫚', category: 'rempah' },
  ];
}

export async function fetchSellerProducts(sellerId: string) {
  return fetchMarketplaceProducts({ sellerId, limit: 20 });
}

export async function fetchSellerProfile(sellerId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, location_province, location_city, identity_verified, created_at')
    .eq('id', sellerId)
    .single();

  if (error) throw error;
  return data;
}

export async function decreaseProductStock(productId: string, soldKg: number) {
  const { error } = await supabase.rpc('decrease_product_stock', {
    p_product_id: productId,
    p_sold_kg: soldKg,
  });
  if (error) {
    const { data: product } = await supabase
      .from('products')
      .select('stock_kg, sold_count')
      .eq('id', productId)
      .single();

    if (product) {
      const newStock = Math.max(0, (product.stock_kg as number) - soldKg);
      await supabase
        .from('products')
        .update({
          stock_kg: newStock,
          sold_count: (product.sold_count as number) + soldKg,
          is_active: newStock > 0,
        })
        .eq('id', productId);
    }
  }
}
