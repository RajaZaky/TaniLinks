import { supabase } from '../../config/supabase';

interface CreateProductData {
  name: string;
  commodity_id: number;
  price: number;
  stock_kg: number;
  description?: string;
  location?: string;
  pickup_lat?: number;
  pickup_lng?: number;
  freshness_score?: number;
}

export async function createProduct(farmerId: string, data: CreateProductData) {
  const { data: result, error } = await supabase
    .from('products')
    .insert({
      seller_id: farmerId,
      commodity_id: data.commodity_id,
      name: data.name,
      description: data.description ?? '',
      icon: '🌿',
      price: data.price,
      unit: '/kg',
      stock_kg: data.stock_kg,
      category: 'Komoditas',
      location: data.location ?? '',
      pickup_lat: data.pickup_lat ?? null,
      pickup_lng: data.pickup_lng ?? null,
      freshness_score: data.freshness_score ?? 90,
      is_active: true,
    })
    .select('id')
    .single();

  if (error) throw error;
  return result;
}

export async function getMyProducts(farmerId: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      name,
      price,
      stock_kg,
      is_active,
      sold_count,
      rating,
      freshness_score,
      location,
      created_at,
      updated_at,
      commodities (
        id,
        name,
        icon
      )
    `)
    .eq('seller_id', farmerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function updateProduct(productId: string, farmerId: string, data: Partial<CreateProductData>) {
  const { error } = await supabase
    .from('products')
    .update({
      name: data.name,
      commodity_id: data.commodity_id,
      price: data.price,
      stock_kg: data.stock_kg,
      description: data.description,
      location: data.location,
      pickup_lat: data.pickup_lat,
      pickup_lng: data.pickup_lng,
      freshness_score: data.freshness_score,
      updated_at: new Date().toISOString(),
    })
    .eq('id', productId)
    .eq('seller_id', farmerId);

  if (error) throw error;
}

export async function toggleProductActive(productId: string, farmerId: string, isActive: boolean) {
  const { error } = await supabase
    .from('products')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', productId)
    .eq('seller_id', farmerId);

  if (error) throw error;
}

export async function deleteProduct(productId: string, farmerId: string) {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)
    .eq('seller_id', farmerId);

  if (error) throw error;
}

export async function getMyProductOrders(farmerId: string) {
  const { data, error } = await supabase
    .from('order_items')
    .select(`
      id,
      quantity_kg,
      price_per_unit,
      subtotal,
      product_name,
      created_at,
      orders (
        id,
        status,
        created_at,
        shipping_address,
        profiles!buyer_id (
          full_name
        ),
        shipments (
          status,
          pickup_at,
          delivered_at
        )
      )
    `)
    .eq('seller_id', farmerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getAllCommodities() {
  try {
    const { data: checkData } = await supabase.from('commodities').select('id');
    if (!checkData || checkData.length === 0) {
      await supabase.from('commodities').insert([
        { id: 1, name: 'Sayuran', icon: '🥬', color: '#16a34a', bg_color: '#f0fdf4', category: 'sayuran' },
        { id: 2, name: 'Biji-bijian', icon: '🌾', color: '#ca8a04', bg_color: '#fefce8', category: 'biji' },
        { id: 3, name: 'Buah-buahan', icon: '🥭', color: '#ea580c', bg_color: '#fff7ed', category: 'buah' },
        { id: 4, name: 'Umbi-umbian', icon: '🥔', color: '#854d0e', bg_color: '#fefce8', category: 'umbi' },
        { id: 5, name: 'Rempah-rempah', icon: '🫚', color: '#b45309', bg_color: '#fffbeb', category: 'rempah' }
      ]);
    }

    const { data, error } = await supabase
      .from('commodities')
      .select('id, name, icon, category')
      .order('id');

    if (error) throw error;
    if (data && data.length > 0) return data;
  } catch (err) {
    console.error('Failed to fetch commodities, using fallback:', err);
  }

  return [
    { id: 1, name: 'Sayuran', icon: '🥬', category: 'sayuran' },
    { id: 2, name: 'Biji-bijian', icon: '🌾', category: 'biji' },
    { id: 3, name: 'Buah-buahan', icon: '🥭', category: 'buah' },
    { id: 4, name: 'Umbi-umbian', icon: '🥔', category: 'umbi' },
    { id: 5, name: 'Rempah-rempah', icon: '🫚', category: 'rempah' },
  ];
}
