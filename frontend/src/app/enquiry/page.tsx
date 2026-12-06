import type { Metadata } from 'next';
import { EnquiryForm } from '../../components/EnquiryForm';

export const metadata: Metadata = {
  title: 'Send a Mattress Enquiry',
  description: 'Ask Kriya Mattress about an available mattress, size or thickness.',
  alternates: { canonical: '/enquiry' }
};

interface EnquiryPageProps {
  searchParams: Promise<{ product?: string | string[]; variant?: string | string[] }>;
}

export default async function EnquiryPage({ searchParams }: EnquiryPageProps) {
  const params = await searchParams;
  const productSlug = Array.isArray(params.product) ? params.product[0] : params.product;
  const initialVariantId = Array.isArray(params.variant) ? params.variant[0] : params.variant;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-7 text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Kriya Mattress</span>
        <h1 className="mt-1 text-3xl font-black text-brand-charcoal">Mattress Enquiry</h1>
        <p className="mt-2 text-sm text-brand-charcoal-muted">Tell us which mattress and variant you are interested in.</p>
      </div>
      <div className="rounded-3xl border border-brand-ivory-dark bg-white p-5 shadow-sm sm:p-8">
        <EnquiryForm key={`${productSlug || ''}:${initialVariantId || ''}`} productSlug={productSlug} initialVariantId={initialVariantId} />
      </div>
    </div>
  );
}
