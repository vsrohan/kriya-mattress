import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-brand-olive">404</p>
      <h1 className="mt-2 text-3xl font-black text-brand-charcoal">Page not found</h1>
      <p className="mt-3 text-sm text-brand-charcoal-muted">The page may have moved. Browse the mattress catalogue or return home.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-xl border border-brand-ivory-dark px-4 py-3 text-sm font-bold text-brand-green hover:bg-white">Home</Link>
        <Link href="/shop" className="rounded-xl bg-brand-green px-4 py-3 text-sm font-bold text-white hover:bg-brand-green-dark">Mattresses</Link>
      </div>
    </div>
  );
}
