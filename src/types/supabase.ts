export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; email: string; full_name: string; role: 'petani' | 'pengepul' | 'buyer'; phone: string | null; avatar_url: string | null; avatar_initial: string | null; location_province: string | null; location_city: string | null; location_full: string | null; identity_verified: boolean; land_location: string | null; land_area_hectare: number | null; created_at: string; updated_at: string; };
        Insert: { id: string; email: string; full_name: string; role: 'petani' | 'pengepul' | 'buyer'; phone?: string | null; avatar_url?: string | null; location_province?: string | null; location_city?: string | null; location_full?: string | null; identity_verified?: boolean; land_location?: string | null; land_area_hectare?: number | null; created_at?: string; updated_at?: string; };
        Update: { id?: string; email?: string; full_name?: string; role?: 'petani' | 'pengepul' | 'buyer'; phone?: string | null; avatar_url?: string | null; location_province?: string | null; location_city?: string | null; location_full?: string | null; identity_verified?: boolean; land_location?: string | null; land_area_hectare?: number | null; updated_at?: string; };
        Relationships: [{ foreignKeyName: "profiles_id_fkey"; columns: ["id"]; referencedRelation: "users"; referencedColumns: ["id"] }];
      };
      commodities: {
        Row: { id: number; name: string; icon: string; color: string; bg_color: string; category: string | null; base_price: number; unit: string; cycle_days: number; description: string | null; created_at: string; };
        Insert: { id?: number; name: string; icon: string; color: string; bg_color: string; category?: string | null; base_price?: number; unit?: string; cycle_days?: number; description?: string | null; created_at?: string; };
        Update: { id?: number; name?: string; icon?: string; color?: string; bg_color?: string; category?: string | null; base_price?: number; unit?: string; cycle_days?: number; description?: string | null; };
        Relationships: [];
      };
      products: {
        Row: { id: string; seller_id: string; commodity_id: number; name: string; description: string | null; icon: string; image_url: string | null; price: number; unit: string; stock_kg: number; category: string; location: string; rating: number; sold_count: number; badge: string | null; freshness_score: number; is_active: boolean; created_at: string; updated_at: string; };
        Insert: { id?: string; seller_id: string; commodity_id: number; name: string; description?: string | null; icon: string; image_url?: string | null; price: number; unit?: string; stock_kg: number; category: string; location: string; rating?: number; sold_count?: number; badge?: string | null; freshness_score?: number; is_active?: boolean; created_at?: string; updated_at?: string; };
        Update: { id?: string; seller_id?: string; commodity_id?: number; name?: string; description?: string | null; icon?: string; image_url?: string | null; price?: number; unit?: string; stock_kg?: number; category?: string; location?: string; rating?: number; sold_count?: number; badge?: string | null; freshness_score?: number; is_active?: boolean; updated_at?: string; };
        Relationships: [
          { foreignKeyName: "products_seller_id_fkey"; columns: ["seller_id"]; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "products_commodity_id_fkey"; columns: ["commodity_id"]; referencedRelation: "commodities"; referencedColumns: ["id"] },
        ];
      };
      cart_items: {
        Row: { id: string; user_id: string; product_id: string; quantity_kg: number; created_at: string; updated_at: string; };
        Insert: { id?: string; user_id: string; product_id: string; quantity_kg?: number; created_at?: string; updated_at?: string; };
        Update: { id?: string; user_id?: string; product_id?: string; quantity_kg?: number; updated_at?: string; };
        Relationships: [
          { foreignKeyName: "cart_items_user_id_fkey"; columns: ["user_id"]; referencedRelation: "profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "cart_items_product_id_fkey"; columns: ["product_id"]; referencedRelation: "products"; referencedColumns: ["id"] },
        ];
      };
      orders: {
        Row: { id: string; buyer_id: string; status: string; shipping_address: Json; payment_method: string; subtotal: number; shipping_cost: number; total: number; delivery_slot: string | null; freshness_prediction_score: number | null; created_at: string; updated_at: string; };
        Insert: { id?: string; buyer_id: string; status?: string; shipping_address: Json; payment_method: string; subtotal: number; shipping_cost?: number; total: number; delivery_slot?: string | null; freshness_prediction_score?: number | null; created_at?: string; updated_at?: string; };
        Update: { id?: string; buyer_id?: string; status?: string; shipping_address?: Json; payment_method?: string; subtotal?: number; shipping_cost?: number; total?: number; delivery_slot?: string | null; freshness_prediction_score?: number | null; updated_at?: string; };
        Relationships: [
          { foreignKeyName: "orders_buyer_id_fkey"; columns: ["buyer_id"]; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      forum_threads: {
        Row: { id: string; author_id: string; title: string; content: string; category: string; location: string | null; image_url: string | null; upvotes: number; reply_count: number; view_count: number; is_pinned: boolean; created_at: string; updated_at: string; };
        Insert: { id?: string; author_id: string; title: string; content: string; category: string; location?: string | null; image_url?: string | null; upvotes?: number; reply_count?: number; view_count?: number; is_pinned?: boolean; created_at?: string; updated_at?: string; };
        Update: { id?: string; author_id?: string; title?: string; content?: string; category?: string; location?: string | null; image_url?: string | null; upvotes?: number; reply_count?: number; view_count?: number; is_pinned?: boolean; updated_at?: string; };
        Relationships: [
          { foreignKeyName: "forum_threads_author_id_fkey"; columns: ["author_id"]; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
      notifications: {
        Row: { id: string; user_id: string; type: string; icon: string; title: string; message: string; related_id: string | null; related_type: string | null; is_read: boolean; created_at: string; };
        Insert: { id?: string; user_id: string; type: string; icon: string; title: string; message: string; related_id?: string | null; related_type?: string | null; is_read?: boolean; created_at?: string; };
        Update: { id?: string; user_id?: string; type?: string; icon?: string; title?: string; message?: string; related_id?: string | null; related_type?: string | null; is_read?: boolean; };
        Relationships: [
          { foreignKeyName: "notifications_user_id_fkey"; columns: ["user_id"]; referencedRelation: "profiles"; referencedColumns: ["id"] },
        ];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
}
