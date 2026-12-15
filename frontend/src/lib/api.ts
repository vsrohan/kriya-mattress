import { Category, Product } from './types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:5001/api' : '');

export function apiUrl(path: string): string {
  if (!API_BASE) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured for this deployment.');
  }

  if (process.env.NODE_ENV === 'production' && !API_BASE.startsWith('https://')) {
    throw new Error('NEXT_PUBLIC_API_URL must use HTTPS in production.');
  }

  return `${API_BASE.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

async function parseResponse(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    throw new Error('The server returned an invalid response. Please try again later.');
  }
}

export async function fetchProducts(
  params: Record<string, string> = {}
): Promise<{ products: Product[]; totalCount: number }> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${apiUrl('products')}?${qs}`, { cache: 'no-store' });
  const data = await parseResponse(res);

  if (!res.ok || !Array.isArray(data.products)) {
    throw new Error(data.message || 'The product catalogue could not be loaded.');
  }

  return {
    products: data.products,
    totalCount: data.totalCount ?? data.products.length
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(apiUrl('categories'), { cache: 'no-store' });
  const data = await parseResponse(res);

  if (!res.ok || !Array.isArray(data.categories)) {
    throw new Error(data.message || 'The mattress categories could not be loaded.');
  }

  return data.categories;
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const res = await fetch(
    apiUrl(`products/${encodeURIComponent(slug)}`),
    { cache: 'no-store' }
  );

  const data = await parseResponse(res);

  if (!res.ok) {
    throw new Error(data.message || 'Product details could not be loaded.');
  }

  return data.product || null;
}