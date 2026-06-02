export type ProductPreview = {
  asin: string;
  url: string;
  targetPrice: number | null;
  title: string;
  imageUrl: string | null;
  currentPrice: number | null;
  willReactivate: boolean;
};

export type ProductCreated = {
  id: number;
  asin: string;
  url: string;
  title: string | null;
  image_url: string | null;
  target_price: number;
  created_at: string;
  updated_at: string;
};
