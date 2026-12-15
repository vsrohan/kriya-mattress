'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
import { fetchProductBySlug, fetchProducts } from '../lib/api';
import { Product } from '../lib/types';
import { EnquirySubmissionResult, submitEnquiry } from '../lib/enquiries';

interface EnquiryFormProps {
  productSlug?: string;
  initialVariantId?: string;
}

const fieldClass =
  'w-full rounded-xl border border-brand-ivory-dark bg-brand-ivory px-3.5 py-2.5 text-sm focus:border-brand-green focus:outline-none focus:ring-1 focus:ring-brand-green';

const labelClass = 'mb-1 block text-xs font-bold text-brand-charcoal';

const normalizeIndianMobile = (value: string): string | null => {
  const digits = value.replace(/\D/g, '');
  const nationalNumber =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits;

  return /^[6-9]\d{9}$/.test(nationalNumber)
    ? `+91${nationalNumber}`
    : null;
};

export function EnquiryForm({
  productSlug,
  initialVariantId,
}: EnquiryFormProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(!productSlug);
  const [productLoading, setProductLoading] = useState(Boolean(productSlug));
  const [productError, setProductError] = useState<string | null>(null);

  const [selectedProductSlug, setSelectedProductSlug] = useState(
    productSlug || ''
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariantId || ''
  );

  const [submissionKey] = useState(() =>
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : ''
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<EnquirySubmissionResult | null>(null);

  const productRequestId = useRef(0);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    quantity: '1',
    requirements: '',
    website: '',
  });

  useEffect(() => {
    if (productSlug) return;

    let active = true;

    fetchProducts()
      .then(({ products: catalogue }) => {
        if (active) setProducts(catalogue);
      })
      .catch((error: unknown) => {
        if (active) {
          setProductError(
            error instanceof Error
              ? error.message
              : 'The mattress catalogue is unavailable.'
          );
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productSlug]);

  useEffect(() => {
    if (!productSlug) return;

    let active = true;
    const requestId = ++productRequestId.current;

    fetchProductBySlug(productSlug)
      .then((loadedProduct) => {
        if (!active || requestId !== productRequestId.current) return;

        if (!loadedProduct) {
          setProductError(
            'This mattress could not be found. Please return to the catalogue and choose another product.'
          );
          return;
        }

        setProduct(loadedProduct);

        const validInitialVariant = loadedProduct.variants.find(
          (variant) => variant.id === initialVariantId
        );

        setSelectedVariantId(
          validInitialVariant?.id ||
            loadedProduct.variants[0]?.id ||
            ''
        );
      })
      .catch((error: unknown) => {
        if (active && requestId === productRequestId.current) {
          setProductError(
            error instanceof Error
              ? error.message
              : 'The mattress service is unavailable.'
          );
        }
      })
      .finally(() => {
        if (active && requestId === productRequestId.current) {
          setProductLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [productSlug, initialVariantId]);

  const updateForm = (field: keyof typeof form, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const chooseProduct = (slug: string) => {
    const requestId = ++productRequestId.current;

    setSelectedProductSlug(slug);
    setSelectedVariantId('');
    setProduct(null);
    setProductError(null);

    if (!slug) {
      setProductLoading(false);
      return;
    }

    setProductLoading(true);

    fetchProductBySlug(slug)
      .then((loadedProduct) => {
        if (requestId !== productRequestId.current) return;

        if (!loadedProduct) {
          setProductError('This mattress is no longer available.');
          return;
        }

        setProduct(loadedProduct);
        setSelectedVariantId(loadedProduct.variants[0]?.id || '');
      })
      .catch((error: unknown) => {
        if (requestId === productRequestId.current) {
          setProductError(
            error instanceof Error
              ? error.message
              : 'The mattress service is unavailable.'
          );
        }
      })
      .finally(() => {
        if (requestId === productRequestId.current) {
          setProductLoading(false);
        }
      });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const mobile = normalizeIndianMobile(form.customerPhone);

    if (
      form.customerName.trim().length < 2 ||
      form.customerName.trim().length > 100
    ) {
      setFormError('Enter your name using 2 to 100 characters.');
      return;
    }

    if (!mobile) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const email = form.customerEmail.trim().toLowerCase();

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setFormError('Enter a valid email address.');
      return;
    }

    if (
      !product ||
      !product.variants.some(
        (variant) => variant.id === selectedVariantId
      )
    ) {
      setFormError('Choose a mattress and size before submitting.');
      return;
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) < 1 ||
      Number(form.quantity) > 100
    ) {
      setFormError('Quantity must be between 1 and 100.');
      return;
    }

    if (form.requirements.length > 2000) {
      setFormError('Message must be 2,000 characters or fewer.');
      return;
    }

    if (!submissionKey) {
      setFormError(
        'The form is still preparing. Please wait a moment and try again.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const submitted = await submitEnquiry({
        submissionKey,
        customerName: form.customerName.trim(),
        customerPhone: mobile,
        customerEmail: email,
        productSlug: selectedProductSlug,
        variantId: selectedVariantId,
        quantity: Number(form.quantity),
        requirements: form.requirements.trim(),
        website: form.website,
      });

      setResult(submitted);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We could not submit your enquiry. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (productsLoading || productLoading) {
    return (
      <p
        role="status"
        className="py-8 text-center text-sm text-brand-charcoal-muted"
      >
        Loading mattress details…
      </p>
    );
  }

  if (productError) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
      >
        {productError}
      </p>
    );
  }

  if (result) {
    if (result.notificationStatus === 'SENT') {
      return (
        <div role="status" className="space-y-4 py-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />

          <h2 className="text-xl font-black text-brand-charcoal">
            Your enquiry was submitted and the team notification was accepted
          </h2>

          <p className="mx-auto max-w-lg text-sm text-brand-charcoal-muted">
            Thank you. The team will contact you about your mattress enquiry.
          </p>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
      >
        <h2 className="font-black">
          We saved your enquiry, but the email could not be confirmed.
        </h2>

        <p>
          Your request has been saved. You can contact the Kriya Mattress team
          directly if you need assistance.
        </p>

        <p>
          Enquiry reference: <strong>{result.enquiryId}</strong>
        </p>

        <div className="flex flex-wrap gap-4">
          <a
            href="tel:+919677863862"
            className="inline-block font-bold underline"
          >
            Call 9677863862
          </a>

          <a
            href="mailto:kriyamattress@gmail.com"
            className="inline-block font-bold underline"
          >
            Email Kriya Mattress
          </a>
        </div>
      </div>
    );
  }

  const selectedVariant = product?.variants.find(
    (variant) => variant.id === selectedVariantId
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-name" className={labelClass}>
            Customer Name *
          </label>

          <input
            id="enquiry-name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
            value={form.customerName}
            onChange={(event) =>
              updateForm('customerName', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="enquiry-phone" className={labelClass}>
            Mobile Number *
          </label>

          <input
            id="enquiry-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={14}
            placeholder="+91 9876543210"
            required
            value={form.customerPhone}
            onChange={(event) =>
              updateForm(
                'customerPhone',
                event.target.value.replace(/[^\d+]/g, '')
              )
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="enquiry-email" className={labelClass}>
            Email Address *
          </label>

          <input
            id="enquiry-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={form.customerEmail}
            onChange={(event) =>
              updateForm('customerEmail', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="enquiry-product" className={labelClass}>
            Product Name *
          </label>

          {productSlug ? (
            <input
              id="enquiry-product"
              readOnly
              value={product?.name || ''}
              className={`${fieldClass} cursor-not-allowed text-brand-charcoal-muted`}
            />
          ) : (
            <select
              id="enquiry-product"
              required
              value={selectedProductSlug}
              onChange={(event) => chooseProduct(event.target.value)}
              className={fieldClass}
            >
              <option value="">Select a mattress</option>

              {products.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-size" className={labelClass}>
            Product Size / Variant *
          </label>

          <select
            id="enquiry-size"
            required
            disabled={!product}
            value={selectedVariantId}
            onChange={(event) =>
              setSelectedVariantId(event.target.value)
            }
            className={fieldClass}
          >
            <option value="">Select size and thickness</option>

            {product?.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.size} ({variant.dimensions}) · {variant.thickness} ·
                ₹{variant.price.toLocaleString('en-IN')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enquiry-quantity" className={labelClass}>
            Quantity *
          </label>

          <input
            id="enquiry-quantity"
            type="number"
            min={1}
            max={100}
            step={1}
            required
            value={form.quantity}
            onChange={(event) =>
              updateForm('quantity', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        {selectedVariant && (
          <p className="text-xs text-brand-charcoal-muted sm:col-span-2">
            Selected price:{' '}
            <strong className="text-brand-green">
              ₹{selectedVariant.price.toLocaleString('en-IN')}
            </strong>{' '}
            · Prices are subject to change without prior notice.
          </p>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="enquiry-message" className={labelClass}>
            Message{' '}
            <span className="font-normal text-brand-charcoal-muted">
              (optional)
            </span>
          </label>

          <textarea
            id="enquiry-message"
            rows={4}
            maxLength={2000}
            value={form.requirements}
            onChange={(event) =>
              updateForm('requirements', event.target.value)
            }
            placeholder="Tell us what you would like to know."
            className={fieldClass}
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="enquiry-website">Website</label>

        <input
          id="enquiry-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) =>
            updateForm('website', event.target.value)
          }
        />
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !submissionKey || !product}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3.5 text-sm font-bold text-white shadow transition-colors hover:bg-brand-green-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        )}

        {isSubmitting ? 'Submitting enquiry…' : 'Submit Enquiry'}
      </button>

      <p className="text-center text-[11px] text-brand-charcoal-muted">
        Your details are used only to respond to this mattress enquiry.
      </p>
    </form>
  );
}