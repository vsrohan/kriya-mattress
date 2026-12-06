import type { Metadata } from 'next';
import ShopCatalogue from '../../components/ShopCatalogue';

export const metadata: Metadata = {
  title: 'Mattress Catalogue',
  description: 'Browse Kriya Mattress products, search and filter by size, thickness and listed price.',
  alternates: { canonical: '/shop' }
};

interface ShopPageProps {
  searchParams: Promise<{ search?: string | string[] }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const initialSearch = Array.isArray(params.search) ? params.search[0] : params.search;
  const search = initialSearch || '';
  return <ShopCatalogue key={search} initialSearch={search} />;
}
