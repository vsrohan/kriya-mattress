import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Phone, ShoppingBag } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Kriya Mattress',
  description: 'Contact Kriya Mattress by phone or email, or send an enquiry about a mattress product or size.',
  alternates: { canonical: '/contact' }
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-wider text-brand-olive">We are here to help</p>
      <h1 className="mt-2 text-3xl font-black text-brand-charcoal sm:text-4xl">Contact Kriya Mattress</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-charcoal-muted">For questions about a mattress, size or listed price, call us, email our team, or submit a product enquiry.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-brand-ivory-dark bg-white p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-ivory text-brand-green">
            <Phone aria-hidden="true" className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-black text-brand-charcoal">Phone</h2>
          <p className="mt-2 text-sm text-brand-charcoal-muted">Call our customer support team directly.</p>
          <a href="tel:+919677863862" className="mt-4 inline-block font-bold text-brand-green hover:underline">9677863862</a>
        </div>
        <div className="rounded-2xl border border-brand-ivory-dark bg-white p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-ivory text-brand-green">
            <Mail aria-hidden="true" className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-black text-brand-charcoal">Email</h2>
          <p className="mt-2 text-sm text-brand-charcoal-muted">Send a message to the Kriya Mattress team.</p>
          <a href="mailto:kriyamattress@gmail.com" className="mt-4 inline-block break-all font-bold text-brand-green hover:underline">kriyamattress@gmail.com</a>
        </div>
        <div className="rounded-2xl border border-brand-ivory-dark bg-white p-6 sm:col-span-2 lg:col-span-1">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-ivory text-brand-green">
            <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-black text-brand-charcoal">Product enquiries</h2>
          <p className="mt-2 text-sm text-brand-charcoal-muted">Choose a mattress and variant to include it with your request.</p>
          <Link href="/shop" className="mt-4 inline-block font-bold text-brand-green hover:underline">Browse mattresses and enquire</Link>
        </div>
      </div>
    </div>
  );
}
