export type Product = {
  id: number;
  asin: string;
  title: string | null;
  url: string;
  image_url: string | null;
  target_price: number;
  created_at: string;
  updated_at: string;
  last_price: number | null;
  last_checked_at: string | null;
  previous_price?: number | null;
  previous_checked_at?: string | null;
  lowest_price?: number | null;
  lowest_checked_at?: string | null;
};