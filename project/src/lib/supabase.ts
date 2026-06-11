import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface GearItem {
  id: string;
  name: string;
  description: string | null;
  category: 'Camping' | 'Hiking' | 'Skiing' | 'Other';
  daily_rate: number;
  weekly_rate: number | null;
  stock: number;
  status: 'available' | 'unavailable';
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface GearPackage {
  id: string;
  name: string;
  description: string | null;
  total_price: number;
  gear_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface RentalOrder {
  id: string;
  customer_name: string;
  email: string;
  phone: string | null;
  item_type: 'gear' | 'package';
  item_id: string;
  item_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  special_requests: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProxyOrder {
  id: string;
  customer_name: string;
  email: string;
  product_url: string;
  specs: string | null;
  status: 'pending-quote' | 'quoted' | 'payment-received' | 'purchased' | 'shipped' | 'delivered' | 'cancelled';
  quoted_amount: number | null;
  service_fee: number | null;
  shipping_estimate: number | null;
  quoted_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
