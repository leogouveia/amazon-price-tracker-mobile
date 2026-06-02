import type { Product } from '@/types/product';
import type { ProductCreated, ProductPreview } from '@/types/product-preview';
import type { PriceHistoryEntry } from '@/types/price-history';
import { apiFetch } from './client';

export function listProducts(): Promise<Product[]> {
  return apiFetch('/api/products');
}

export function getProduct(asin: string): Promise<Product> {
  return apiFetch(`/api/products/${encodeURIComponent(asin)}`);
}

export function getProductHistory(asin: string): Promise<PriceHistoryEntry[]> {
  return apiFetch(`/api/products/${encodeURIComponent(asin)}/history`);
}
export type PreviewProductInput = {
  url: string;
  targetPrice?: number | null;
};

export function previewProduct(input: PreviewProductInput): Promise<ProductPreview> {
  return apiFetch('/api/products/preview', {
    method: 'POST',
    body: JSON.stringify({
      url: input.url,
      ...(input.targetPrice != null && input.targetPrice > 0
        ? { targetPrice: input.targetPrice }
        : {}),
    }),
  });
}

export type CreateProductInput = {
  url: string;
  targetPrice?: number | null;
  title?: string | null;
  imageUrl?: string | null;
  currentPrice?: number | null;
};

export function createProduct(input: CreateProductInput): Promise<ProductCreated> {
  return apiFetch('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      url: input.url,
      ...(input.targetPrice != null && input.targetPrice > 0
        ? { targetPrice: input.targetPrice }
        : {}),
      ...(input.title ? { title: input.title } : {}),
      ...(input.imageUrl ? { imageUrl: input.imageUrl } : {}),
      ...(input.currentPrice != null ? { currentPrice: input.currentPrice } : {}),
    }),
  });
}
