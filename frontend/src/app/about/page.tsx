import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Kriya Mattress',
  description: 'Learn about Kriya Mattress and browse our mattress catalogue.',
  alternates: { canonical: '/about' }
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-wider text-brand-olive">About us</p>
      <h1 className="mt-2 text-3xl font-black text-brand-charcoal sm:text-4xl">Kriya Mattress (கிரியா மேட்ரஸ்)</h1>
      <p className="mt-4 text-lg font-semibold text-brand-green">Sleep Better, Wake Better.</p>
      <div className="mt-7 space-y-4 text-base leading-7 text-brand-charcoal-muted">
        <p>Kriya Mattress offers a catalogue of mattresses with product names, sizes, thicknesses and listed prices for customers to review.</p>
        <p>Use the catalogue to compare the available product options. If you need help with a product or variant, submit an enquiry and the Kriya team will follow up with you.</p>
      </div>
      <Link href="/shop" className="mt-8 inline-flex rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white hover:bg-brand-green-dark">Browse mattresses</Link>
    </div>
  );
}
