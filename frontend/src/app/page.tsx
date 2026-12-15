'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Mail, Phone, SearchCheck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../lib/api';
import { Product } from '../lib/types';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProducts({ limit: '6' })
      .then(({ products: catalogue }) => {
        if (active) setProducts(catalogue);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'The mattress catalogue is unavailable.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-brand-green text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(198,164,92,0.2),transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
          <div>
            <div className="mb-5">
              <Image
                src="/brand/kriya-logo.jpg"
                alt="Kriya Mattress · கிரியா மெத்தை"
                width={1024}
                height={560}
                priority
                className="h-auto w-full max-w-[280px] rounded-2xl border border-white/20 shadow-xl object-contain sm:max-w-[340px]"
              />
            </div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-gold">Kriya Mattress · கிரியா மெத்தை</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">Sleep Better,<br />Wake Better.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
              Explore Kriya Mattress products, available sizes and listed prices. Have a question? Send an enquiry or call our team directly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="inline-flex items-center gap-2 rounded-xl bg-brand-gold px-5 py-3.5 text-sm font-bold text-brand-charcoal transition-colors hover:bg-white">
                Browse mattresses <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10">
                <Mail aria-hidden="true" className="h-4 w-4" /> Contact us
              </Link>
              <a href="tel:+919677863862" className="inline-flex items-center gap-2 rounded-xl border border-brand-gold/60 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/20">
                <Phone aria-hidden="true" className="h-4 w-4 text-brand-gold" /> 9677863862
              </a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl">
            <Image src="/brand/kriya-price-list.jpg" alt="Kriya Mattress official product sizes and price list" width={768} height={1024} priority className="h-auto w-full object-contain" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-olive">The catalogue</p>
            <h2 className="mt-1 text-2xl font-black text-brand-charcoal sm:text-3xl">Explore our mattresses</h2>
            <p className="mt-2 text-sm text-brand-charcoal-muted">See available sizes, thicknesses and prices before you enquire. Prices are subject to change without prior notice.</p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-1 text-sm font-bold text-brand-green hover:underline">
            View all <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <p role="status" className="rounded-2xl border border-brand-ivory-dark bg-white p-8 text-center text-sm text-brand-charcoal-muted">Loading mattresses…</p>
        ) : error ? (
          <p role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-center text-sm text-red-800">{error}</p>
        ) : products.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => <ProductCard key={product.id} product={product} priority={index === 0} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-ivory-dark bg-white p-8 text-center">
            <SearchCheck className="mx-auto h-8 w-8 text-brand-olive" />
            <p className="mt-3 font-bold">The catalogue is being updated.</p>
            <Link href="/contact" className="mt-2 inline-block text-sm font-semibold text-brand-green hover:underline">Contact Kriya Mattress</Link>
          </div>
        )}
      </section>

      <section className="border-y border-brand-ivory-dark bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            ['Product options', 'Compare available sizes and thicknesses.'],
            ['Listed prices', 'Each price is shown with its mattress variant.'],
            ['Personal enquiry', 'Ask the Kriya team about the product you choose.']
          ].map(([title, detail]) => (
            <div key={title} className="rounded-xl bg-brand-ivory p-5">
              <h3 className="font-black text-brand-charcoal">{title}</h3>
              <p className="mt-1 text-sm text-brand-charcoal-muted">{detail}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
