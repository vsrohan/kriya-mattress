'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Mattresses' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' }
];

export default function Header() {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const search = query.trim();
    router.push(search ? `/shop?search=${encodeURIComponent(search)}` : '/shop');
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-ivory-dark bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Kriya Mattress home" className="shrink-0">
          <Image src="/brand/kriya-logo.jpg" alt="Kriya Mattress · கிரியா மெத்தை" width={1024} height={560} priority loading="eager" className="h-11 w-auto rounded-lg object-contain sm:h-14" />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-semibold text-brand-charcoal transition-colors hover:text-brand-green">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <form onSubmit={handleSearch} role="search" className="flex items-center rounded-full border border-brand-ivory-dark bg-brand-ivory px-3 py-2">
            <Search aria-hidden="true" className="h-4 w-4 text-brand-olive" />
            <input aria-label="Search mattresses" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search mattresses" className="w-36 bg-transparent pl-2 text-xs outline-none placeholder:text-brand-charcoal-muted" />
          </form>
          <Link href="/shop" className="rounded-full bg-brand-green px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-green-dark">
            Browse mattresses
          </Link>
        </div>

        <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-brand-green hover:bg-brand-ivory md:hidden">
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-brand-ivory-dark bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} role="search" className="mb-3 flex items-center rounded-xl border border-brand-ivory-dark bg-brand-ivory px-3 py-2.5">
            <Search aria-hidden="true" className="h-4 w-4 text-brand-olive" />
            <input aria-label="Search mattresses" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search mattresses" className="w-full bg-transparent pl-2 text-sm outline-none placeholder:text-brand-charcoal-muted" />
          </form>
          <nav aria-label="Mobile navigation" className="grid gap-1">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-charcoal hover:bg-brand-ivory">
                {item.label}
              </Link>
            ))}
            <a href="tel:+919677863862" onClick={() => setMenuOpen(false)} className="mt-1 rounded-lg bg-brand-ivory px-3 py-2.5 text-sm font-bold text-brand-green hover:bg-brand-ivory-dark">
              Call: 9677863862
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
