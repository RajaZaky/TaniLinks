export type UserRole = 'petani' | 'pengepul' | 'buyer' | 'driver';
export type BuyerType = 'individual' | 'pengepul' | 'restaurant' | 'f_and_b' | 'retail' | 'distributor' | 'hotel' | 'pasar_induk' | 'umkm';
export type VehicleType = 'motorcycle' | 'car' | 'pickup' | 'box_truck' | 'truck' | 'cooler_truck';
export type DeliveryType = 'regular' | 'express' | 'scheduled';
export type DeliveryTimeWindow = 'morning' | 'afternoon' | 'evening';
export type ShipmentStatusNew = 'waiting_driver' | 'assigned' | 'picked_up' | 'delivered' | 'cancelled';
export type FreshnessRisk = 'low' | 'medium' | 'high';
export type OrderStatus = 'diproses' | 'dikirim' | 'selesai' | 'dibatalkan';
export type ShipmentStatus = 'dikemas' | 'dikirim' | 'dalam_perjalanan' | 'tiba';
export type PaymentMethod = 'bca' | 'bri' | 'cod' | 'ewallet';
export type AlertType = 'danger' | 'warning' | 'info';
export type FreshnessLevel = 'fresh' | 'medium' | 'nearly' | 'spoiled';
export type StockStatus = 'banyak' | 'sedang' | 'sedikit';
export type ForumCategory = 'harga' | 'distribusi' | 'hama' | 'panen' | 'logistik' | 'freshcheck' | 'marketplace' | 'driver';
export type TransactionType = 'pembelian' | 'penjualan';
export type PriceMode = 'actual' | 'prediction' | 'delta';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  buyer_type?: BuyerType;
  phone?: string;
  avatar_url?: string;
  avatar_initial?: string;
  location_province?: string;
  location_city?: string;
  location_full?: string;
  identity_verified: boolean;
  land_location?: string;
  land_area_hectare?: number;
  business_docs_url?: string;
  created_at: string;
  updated_at: string;
}

export interface BankAccount {
  id: string;
  profile_id: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_primary: boolean;
  created_at: string;
}

export interface Commodity {
  id: number;
  name: string;
  icon: string;
  color: string;
  bg_color: string;
  category: string;
  base_price: number;
  unit: string;
  cycle_days: number;
  freshness_decay_rate_per_hour?: number;
  description?: string;
  created_at: string;
}

export interface Province {
  id: string;
  name: string;
  geojson?: unknown;
  centroid_lat?: number;
  centroid_lng?: number;
  demand_level: string;
  is_active: boolean;
  created_at: string;
}

export interface OHLCData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface PriceHistory {
  id: number;
  commodity_id: number;
  province_id: string;
  date: string;
  open_price: number;
  high_price: number;
  low_price: number;
  close_price: number;
  volume_kg: number;
  created_at: string;
}

export interface Prediction {
  id: string;
  commodity_id: number;
  province_id?: string;
  forecast_date: string;
  best_case_price?: number;
  most_likely_price: number;
  worst_case_price?: number;
  confidence_upper?: number;
  confidence_lower?: number;
  model_weights?: { lstm: number; xgboost: number; sarima: number };
  created_at: string;
}

export interface Alert {
  id: string;
  type: AlertType;
  icon: string;
  title: string;
  description: string;
  commodity_id?: number;
  province_id?: string;
  is_read: boolean;
  target_role: UserRole[];
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  commodity_id: number;
  name: string;
  description?: string;
  icon: string;
  image_url?: string;
  price: number;
  unit: string;
  stock_kg: number;
  category: string;
  location: string;
  rating: number;
  sold_count: number;
  badge?: string;
  freshness_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity_kg: number;
  product?: Product;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  buyer_id: string;
  status: OrderStatus;
  shipping_address: {
    name: string;
    phone: string;
    street: string;
    city: string;
    province: string;
    postal: string;
    lat?: number;
    lng?: number;
  };
  payment_method: PaymentMethod;
  vehicle_type?: VehicleType;
  delivery_type?: DeliveryType;
  scheduled_delivery_at?: string;
  total_weight_kg?: number;
  driver_id?: string;
  estimated_delivery_at?: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  delivery_slot?: string;
  freshness_prediction_score?: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  unit: string;
  quantity_kg: number;
  price_per_unit: number;
  subtotal: number;
  seller_id?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  method: PaymentMethod;
  amount: number;
  status: string;
  paid_at?: string;
  created_at: string;
}

export interface Shipment {
  id: string;
  order_id?: string;
  from_user_id: string;
  to_user_id: string;
  commodity: string;
  quantity_kg: number;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  vehicle?: string;
  barcode_hash?: string;
  estimated_arrival?: string;
  created_at: string;
  updated_at: string;
}

export interface TraceabilityRecord {
  id: string;
  shipment_id: string;
  step_label: string;
  step_icon: string;
  location?: string;
  description?: string;
  timestamp: string;
  recorded_by?: string;
  verified: boolean;
  created_at: string;
}

export interface FarmPlan {
  id: string;
  farmer_id: string;
  commodity_id: number;
  land_area_hectare: number;
  capital_estimate: number;
  start_date: string;
  location: string;
  harvest_date?: string;
  simulated_roi?: number;
  simulated_total_cost?: number;
  simulated_revenue?: number;
  simulated_yield_kg?: number;
  best_case_price?: number;
  most_likely_price?: number;
  worst_case_price?: number;
  status: string;
  created_at: string;
}

export interface FreshCheck {
  id: string;
  user_id: string;
  product_id?: string;
  commodity: string;
  image_url: string;
  freshness_score: number;
  status: FreshnessLevel;
  spoilage_estimate_hours?: number;
  color_score?: number;
  texture_score?: number;
  firmness_score?: number;
  recommendation?: string;
  recommendation_type?: string;
  confidence: number;
  created_at: string;
}

export interface ForumThread {
  id: string;
  author_id: string;
  title: string;
  content: string;
  category: ForumCategory;
  location?: string;
  image_url?: string;
  upvotes: number;
  reply_count: number;
  view_count: number;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface ForumPost {
  id: string;
  thread_id: string;
  author_id: string;
  content: string;
  upvotes: number;
  is_solution: boolean;
  created_at: string;
}

export interface ForumVote {
  id: string;
  user_id: string;
  target_type: 'thread' | 'post';
  target_id: string;
  vote_value: number;
  created_at: string;
}

export interface StockItem {
  id: string;
  pengepul_id: string;
  commodity_id: number;
  commodity_name: string;
  quantity_kg: number;
  unit_price_buy: number;
  unit_price_sell?: number;
  status: StockStatus;
  supplier_id?: string;
  created_at: string;
  updated_at: string;
}

export interface StockTransaction {
  id: string;
  pengepul_id: string;
  type: TransactionType;
  counterparty_id: string;
  commodity_id: number;
  commodity_name: string;
  quantity_kg: number;
  price_per_kg: number;
  total_amount?: number;
  transaction_date: string;
  status: string;
  notes?: string;
  created_at: string;
}

export interface PartnerFarmer {
  id: string;
  pengepul_id: string;
  farmer_id: string;
  commodity_id?: number;
  status: string;
  partnership_since: string;
  total_transactions: number;
  last_transaction_date?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: AlertType;
  icon: string;
  title: string;
  message: string;
  related_id?: string;
  related_type?: string;
  is_read: boolean;
  created_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  content: string;
  cover_image?: string;
  author_id?: string;
  read_time_minutes: number;
  published_at: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ProvinceStats {
  name: string;
  price: number;
  change: number;
  demand: string;
  buyers: number;
  prediction: number;
}

export interface Driver {
  id: string;
  is_online: boolean;
  current_lat?: number;
  current_lng?: number;
  rating: number;
  total_deliveries: number;
  bank_account_id?: string;
  verified_at?: string;
  created_at: string;
  profile?: Profile;
}

export interface Vehicle {
  id: string;
  driver_id: string;
  type: VehicleType;
  license_plate: string;
  capacity_kg: number;
  has_cooler: boolean;
  volume_m3?: number;
  is_active: boolean;
  documents_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface DriverLocation {
  id: string;
  driver_id: string;
  shipment_id?: string;
  lat: number;
  lng: number;
  recorded_at: string;
}

export interface FreshnessRecord {
  id: string;
  shipment_id: string;
  commodity_id: number;
  score_at_pickup: number;
  predicted_score_on_arrival: number;
  actual_score_on_arrival?: number;
  risk_level: FreshnessRisk;
  vehicle_type: VehicleType;
  has_cooler: boolean;
  ambient_temp_celsius: number;
  road_distance_km: number;
  actual_duration_hours?: number;
  model_version: string;
  created_at: string;
}

export interface FreshnessPredictionInput {
  commodity_id: number;
  road_distance_km: number;
  vehicle_type: VehicleType;
  has_cooler: boolean;
  ambient_temp_celsius?: number;
  score_at_pickup?: number;
}

export interface FreshnessPredictionResult {
  vehicle_type: VehicleType;
  has_cooler: boolean;
  predicted_freshness: number;
  risk_level: FreshnessRisk;
  estimated_duration_hours: number;
}

export interface DeliverySchedule {
  id: string;
  order_id: string;
  preferred_date: string;
  preferred_time_window: DeliveryTimeWindow;
  is_flexible: boolean;
  confirmed_at?: string;
}

export interface AvailableOrderForDriver {
  order_id: string;
  shipment_id: string;
  commodity_name: string;
  quantity_kg: number;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  destination_address: string;
  destination_lat: number;
  destination_lng: number;
  road_distance_km: number;
  estimated_duration_minutes: number;
  delivery_fee: number;
  vehicle_type: VehicleType;
  requires_cooler: boolean;
  freshness_at_listing: number;
  predicted_freshness_on_arrival: number;
  farmer_name: string;
  created_at: string;
}
