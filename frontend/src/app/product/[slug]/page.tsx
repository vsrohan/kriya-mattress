import type { Metadata } from 'next';
import ProductDetails from '../../../components/ProductDetails';
import { fetchProductBySlug } from '../../../lib/api';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await fetchProductBySlug(slug);
    if (product) {
      return {
        title: product.name,
        description: `View sizes, thicknesses and listed prices for ${product.name} from Kriya Mattress.`,
        alternates: { canonical: `/product/${encodeURIComponent(product.slug)}` },
        openGraph: {
          title: `${product.name} | Kriya Mattress`,
          description: `View available sizes and listed prices for ${product.name}.`,
          images: [product.images.find((image) => image.isPrimary)?.url || '/brand/kriya-logo.jpg']
        }
      };
    }
  } catch {
    return { title: 'Mattress details' };
  }
  return { title: 'Mattress not found' };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  return <ProductDetails key={slug} slug={slug} />;
}
