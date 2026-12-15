import type { MetadataRoute } from 'next';
import { fetchProducts } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    {
      url: 'https://kriyamattress.in',
      changeFrequency: 'weekly',
      priority: 1
    },
    {
      url: 'https://kriyamattress.in/shop',
      changeFrequency: 'weekly',
      priority: 0.9
    },
    {
      url: 'https://kriyamattress.in/about',
      changeFrequency: 'monthly',
      priority: 0.5
    },
    {
      url: 'https://kriyamattress.in/contact',
      changeFrequency: 'monthly',
      priority: 0.6
    }
  ];

  try {
    const { products } = await fetchProducts({ limit: '60' });

    const productPages: MetadataRoute.Sitemap = products.map((product) => ({
      url: `https://kriyamattress.in/product/${encodeURIComponent(product.slug)}`,
      changeFrequency: 'weekly',
      priority: 0.8
    }));

    return [...pages, ...productPages];
  } catch (error) {
    console.error('Could not load products for sitemap:', error);
    return pages;
  }
}