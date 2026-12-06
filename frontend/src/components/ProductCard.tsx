'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Product } from '../lib/types';

interface ProductCardProps {
  product: Product;
  initialVariantId?: string;
  priority?: boolean;
}

export default function ProductCard({ product, initialVariantId, priority = false }: ProductCardProps) {
  const [variantId, setVariantId] = useState(initialVariantId || product.variants[0]?.id || '');
  const variant = product.variants.find((item) => item.id === variantId);
  const image = product.images.find((item) => item.isPrimary) || product.images[0];

  return (
    <article className="group overflow-hidden rounded-2xl border border-brand-ivory-dark bg-white shadow-sm transition-shadow hover:shadow-lg">
      <Link href={`/product/${encodeURIComponent(product.slug)}`} className="relative block aspect-square overflow-hidden bg-brand-ivory" aria-label={`View ${product.name}`}>
        <Image
          src={image?.url || '/brand/kriya-price-list.jpg'}
          alt={image?.altText || product.name}
          fill
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 320px"
          className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>
      <div className="p-4 sm:p-5">
        {product.category && <p className="text-[11px] font-bold uppercase tracking-wider text-brand-olive">{product.category.name}</p>}
        <Link href={`/product/${encodeURIComponent(product.slug)}`} className="mt-1 block text-lg font-black leading-snug text-brand-charcoal hover:text-brand-green">
          {product.name}
        </Link>
        {product.tamilName && <p lang="ta" className="mt-1 text-sm text-brand-charcoal-muted">{product.tamilName}</p>}

        {product.variants.length > 0 ? (
          <label className="mt-4 block">
            <span className="mb-1 block text-[11px] font-bold text-brand-charcoal-muted">Size · Thickness</span>
            <select value={variantId} onChange={(event) => setVariantId(event.target.value)} aria-label={`${product.name} size and thickness`} className="w-full rounded-lg border border-brand-ivory-dark bg-white px-3 py-2 text-sm">
              {product.variants.map((item) => (
                <option key={item.id} value={item.id}>{item.size} · {item.thickness}</option>
              ))}
            </select>
          </label>
        ) : (
          <p className="mt-4 text-sm text-brand-charcoal-muted">Price and size details are available by enquiry.</p>
        )}

        <div className="mt-4 flex min-h-9 items-center justify-between gap-3">
          {variant ? (
            <p className="text-xl font-black text-brand-green">₹{variant.price.toLocaleString('en-IN')}</p>
          ) : <span />}
          <Link href={`/product/${encodeURIComponent(product.slug)}`} className="inline-flex items-center gap-1 text-xs font-bold text-brand-green hover:underline">
            Details <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        {variant && (
          <>
            <p className="mt-1 text-xs text-brand-charcoal-muted">{variant.dimensions} · {variant.thickness}</p>
            <p className="mt-1 text-[10px] text-brand-charcoal-muted">Prices subject to change without prior notice.</p>
          </>
        )}
        <Link href={`/enquiry?product=${encodeURIComponent(product.slug)}${variant ? `&variant=${encodeURIComponent(variant.id)}` : ''}`} className="mt-4 block rounded-xl bg-brand-green px-4 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-brand-green-dark">
          Enquire Now
        </Link>
      </div>
    </article>
  );
}
