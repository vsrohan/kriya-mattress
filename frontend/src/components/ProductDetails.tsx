'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { fetchProductBySlug } from '../lib/api';
import { Product } from '../lib/types';

interface ProductDetailsProps {
  slug: string;
}

export default function ProductDetails({ slug }: ProductDetailsProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [variantId, setVariantId] = useState('');
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);
    setProduct(null);
    setVariantId('');
    setImageIndex(0);

    fetchProductBySlug(slug)
      .then((loadedProduct) => {
        if (!active) return;

        if (!loadedProduct) {
          setError(
            'This mattress could not be found in the current catalogue.'
          );
          return;
        }

        setProduct(loadedProduct);
        setVariantId(loadedProduct.variants[0]?.id || '');
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Mattress details are unavailable.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const selectedVariant = product?.variants.find(
    (variant) => variant.id === variantId
  );

  const images = useMemo(() => {
    if (!product?.images?.length) {
      return [
        {
          id: 'fallback',
          url: '/brand/kriya-price-list.jpg',
          altText: product?.name || 'Kriya Mattress',
        },
      ];
    }

    return product.images;
  }, [product]);

  const jsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        image: images.map((image) =>
          new URL(image.url, 'https://kriyamattress.in').toString()
        ),
        brand: {
          '@type': 'Brand',
          name: 'Kriya Mattress',
        },
        ...(product.category
          ? { category: product.category.name }
          : {}),
        ...(product.variants.length > 0
          ? {
              offers: product.variants.map((variant) => ({
                '@type': 'Offer',
                name: `${variant.size} · ${variant.thickness}`,
                priceCurrency: 'INR',
                price: variant.price,
                url: `https://kriyamattress.in/product/${encodeURIComponent(
                  product.slug
                )}?variant=${encodeURIComponent(variant.id)}`,
              })),
            }
          : {}),
      }
    : null;

  if (loading) {
    return (
      <div
        role="status"
        className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-brand-charcoal-muted"
      >
        Loading mattress details…
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p role="alert" className="text-sm text-red-800">
          {error || 'Mattress not found.'}
        </p>

        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 font-bold text-brand-green hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to mattresses
        </Link>
      </div>
    );
  }

  const activeImage = images[Math.min(imageIndex, images.length - 1)];

  return (
    <article className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}

      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-green hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        All mattresses
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="overflow-hidden rounded-3xl border border-brand-ivory-dark bg-brand-ivory">
            <Image
              src={activeImage.url}
              alt={activeImage.altText || product.name}
              width={912}
              height={512}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="mx-auto h-auto max-h-[540px] w-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={image.id}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                  aria-pressed={imageIndex === index}
                  onClick={() => setImageIndex(index)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-white ${
                    imageIndex === index
                      ? 'border-brand-green ring-2 ring-brand-green/20'
                      : 'border-brand-ivory-dark'
                  }`}
                >
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.category && (
            <p className="text-xs font-bold uppercase tracking-wider text-brand-olive">
              {product.category.name}
            </p>
          )}

          <h1 className="mt-2 text-3xl font-black leading-tight text-brand-charcoal sm:text-4xl">
            {product.name}
          </h1>

          {product.tamilName && (
            <p lang="ta" className="mt-2 text-base text-brand-charcoal-muted">
              {product.tamilName}
            </p>
          )}

          <p className="mt-4 max-w-xl text-sm leading-6 text-brand-charcoal-muted">
            Choose an available size and thickness to view its listed price.
            Contact Kriya Mattress if you need more information about this
            option.
          </p>

          {product.variants.length > 0 ? (
            <>
              <label className="mt-7 block">
                <span className="mb-2 block text-sm font-bold text-brand-charcoal">
                  Available size and thickness
                </span>

                <select
                  value={variantId}
                  onChange={(event) => setVariantId(event.target.value)}
                  className="w-full rounded-xl border border-brand-ivory-dark bg-white px-4 py-3 text-sm focus:border-brand-green focus:outline-none"
                >
                  {product.variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variant.size} · {variant.dimensions} · {variant.thickness}
                    </option>
                  ))}
                </select>
              </label>

              {selectedVariant && (
                <div className="mt-4 rounded-2xl bg-brand-ivory p-5">
                  <p className="text-xs font-semibold text-brand-charcoal-muted">
                    Listed price
                  </p>

                  <p className="mt-1 text-3xl font-black text-brand-green">
                    ₹{selectedVariant.price.toLocaleString('en-IN')}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <p>
                      <span className="block text-xs text-brand-charcoal-muted">
                        Size
                      </span>
                      <strong>{selectedVariant.size}</strong>
                    </p>

                    <p>
                      <span className="block text-xs text-brand-charcoal-muted">
                        Dimensions
                      </span>
                      <strong>{selectedVariant.dimensions}</strong>
                    </p>

                    <p>
                      <span className="block text-xs text-brand-charcoal-muted">
                        Thickness
                      </span>
                      <strong>{selectedVariant.thickness}</strong>
                    </p>
                  </div>

                  <p className="mt-4 text-[11px] text-brand-charcoal-muted">
                    Prices are subject to change without prior notice.
                  </p>
                </div>
              )}

              <Link
                href={`/enquiry?product=${encodeURIComponent(
                  product.slug
                )}${
                  selectedVariant
                    ? `&variant=${encodeURIComponent(selectedVariant.id)}`
                    : ''
                }`}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-green-dark sm:w-auto"
              >
                Enquire Now
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <Link
              href={`/enquiry?product=${encodeURIComponent(product.slug)}`}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-green px-5 py-3.5 text-sm font-bold text-white hover:bg-brand-green-dark"
            >
              Enquire Now
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}

          <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-brand-charcoal-muted">
            <Check
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-brand-olive"
            />
            An enquiry is a request for information only; it does not place an
            order or require online payment.
          </p>
        </div>
      </div>
    </article>
  );
}