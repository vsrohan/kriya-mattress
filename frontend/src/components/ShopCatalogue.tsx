'use client';

import { useEffect, useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import { fetchProducts } from '../lib/api';
import { Product } from '../lib/types';

interface ShopCatalogueProps {
  initialSearch: string;
}

export default function ShopCatalogue({ initialSearch }: ShopCatalogueProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('all');
  const [size, setSize] = useState('all');
  const [thickness, setThickness] = useState('all');
  const [maximumPrice, setMaximumPrice] = useState<number | null>(null);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;

    fetchProducts({ limit: '60' })
      .then(({ products: catalogue }) => {
        if (active) setProducts(catalogue);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'The mattress catalogue is unavailable.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const prices = products.flatMap((product) =>
    product.variants.map((variant) => variant.price)
  );

  const minAvailable = prices.length ? Math.min(...prices) : 0;
  const maxAvailable = prices.length ? Math.max(...prices) : 0;
  const effectiveMaximum = maximumPrice ?? maxAvailable;

  const categoryOptions = Array.from(
    new Map(
      products
        .filter((item) => item.category)
        .map((item) => [item.category!.slug, item.category!])
    ).values()
  );

  const sizeOrder = ['King', 'Queen', 'Double', 'Single'];

  const sizeOptions = Array.from(
    new Set(
      products.flatMap((product) =>
        product.variants.map((variant) => variant.size)
      )
    )
  ).sort((a, b) => {
    const ai = sizeOrder.indexOf(a);
    const bi = sizeOrder.indexOf(b);

    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;

    return a.localeCompare(b);
  });

  const thicknessOptions = Array.from(
    new Set(
      products.flatMap((product) =>
        product.variants.map((variant) => variant.thickness)
      )
    )
  ).sort();

  const filteredProducts = useMemo(() => {
    const normalize = (value: string) =>
      value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

    const query = normalize(search);
    const normalizedQuery =
      query.replace(/^kriya\s+/, '').trim() || query;

    return products.filter((product) => {
      const matchesText =
        !query ||
        [
          product.name,
          product.tamilName,
          product.category?.name,
          product.slug.replace(/-/g, ' '),
        ].some((value) => {
          if (!value) return false;

          const text = normalize(value);

          return (
            text.includes(query) ||
            text.includes(normalizedQuery)
          );
        });

      const matchesCategory =
        category === 'all' || product.category?.slug === category;

      const matchesVariant = product.variants.some(
        (variant) =>
          (size === 'all' || variant.size === size) &&
          (thickness === 'all' || variant.thickness === thickness) &&
          variant.price <= effectiveMaximum
      );

      return matchesText && matchesCategory && matchesVariant;
    });
  }, [products, search, category, size, thickness, effectiveMaximum]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-olive">
          Kriya Mattress
        </p>

        <h1 className="mt-1 text-3xl font-black text-brand-charcoal sm:text-4xl">
          Mattress Catalogue
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-brand-charcoal-muted">
          Search and filter available products. Prices shown are for the
          selected size and thickness. Prices are subject to change without
          prior notice.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-brand-ivory-dark bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2">
          <span className="mb-1 block text-xs font-bold text-brand-charcoal">
            Search
          </span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search mattress name"
            aria-label="Search mattresses"
            className="w-full rounded-lg border border-brand-ivory-dark px-3 py-2.5 text-sm outline-none focus:border-brand-green"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold text-brand-charcoal">
            Category
          </span>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-lg border border-brand-ivory-dark bg-white px-3 py-2.5 text-sm"
          >
            <option value="all">All categories</option>

            {categoryOptions.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold text-brand-charcoal">
            Size
          </span>

          <select
            value={size}
            onChange={(event) => setSize(event.target.value)}
            aria-label="Filter by mattress size"
            className="w-full rounded-lg border border-brand-ivory-dark bg-white px-3 py-2.5 text-sm"
          >
            <option value="all">All sizes</option>

            {sizeOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold text-brand-charcoal">
            Thickness
          </span>

          <select
            value={thickness}
            onChange={(event) => setThickness(event.target.value)}
            aria-label="Filter by mattress thickness"
            className="w-full rounded-lg border border-brand-ivory-dark bg-white px-3 py-2.5 text-sm"
          >
            <option value="all">All thicknesses</option>

            {thicknessOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-2 lg:col-span-3">
          <span className="mb-1 flex justify-between text-xs font-bold text-brand-charcoal">
            <span>Maximum price</span>

            <span>
              {prices.length
                ? `₹${minAvailable.toLocaleString('en-IN')} – ₹${effectiveMaximum.toLocaleString('en-IN')}`
                : '—'}
            </span>
          </span>

          <input
            type="range"
            min={minAvailable}
            max={maxAvailable || 0}
            step="500"
            value={effectiveMaximum}
            disabled={!prices.length || minAvailable === maxAvailable}
            onChange={(event) =>
              setMaximumPrice(Number(event.target.value))
            }
            aria-label="Maximum price"
            className="w-full accent-brand-green disabled:opacity-40"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            setSearch('');
            setCategory('all');
            setSize('all');
            setThickness('all');
            setMaximumPrice(null);
          }}
          className="self-end rounded-lg border border-brand-ivory-dark px-3 py-2.5 text-sm font-semibold text-brand-green hover:bg-brand-ivory"
        >
          Clear filters
        </button>
      </div>

      <div className="mb-5 mt-7 flex items-center justify-between">
        <p className="text-sm font-semibold text-brand-charcoal">
          {loading
            ? 'Loading mattresses…'
            : `${filteredProducts.length} ${
                filteredProducts.length === 1 ? 'mattress' : 'mattresses'
              }`}
        </p>
      </div>

      {loading ? (
        <p
          role="status"
          className="rounded-2xl border border-brand-ivory-dark bg-white p-10 text-center text-sm text-brand-charcoal-muted"
        >
          Loading catalogue…
        </p>
      ) : error ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-6 text-center text-sm text-red-800"
        >
          {error}
        </p>
      ) : filteredProducts.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => {
            const matchingVariants = product.variants.filter(
              (variant) =>
                (size === 'all' || variant.size === size) &&
                (thickness === 'all' || variant.thickness === thickness) &&
                variant.price <= effectiveMaximum
            );

            const matchingVariant = matchingVariants[0];

            const filteredProduct: Product = {
              ...product,
              variants: matchingVariants,
            };

            return (
              <ProductCard
                key={`${product.id}-${matchingVariant?.id || ''}`}
                product={filteredProduct}
                initialVariantId={matchingVariant?.id}
                priority={index === 0}
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-ivory-dark bg-white p-10 text-center">
          <p className="font-bold text-brand-charcoal">
            No mattresses match those filters.
          </p>

          <p className="mt-1 text-sm text-brand-charcoal-muted">
            Try clearing one or more filters.
          </p>
        </div>
      )}
    </section>
  );
}
