import Image from 'next/image';
import Link from 'next/link';

const footerLinks = [
  { href: '/shop', label: 'Mattresses' },
  { href: '/about', label: 'About Kriya' },
  { href: '/contact', label: 'Contact' }
];

export default function Footer() {
  return (
    <footer className="border-t border-brand-ivory-dark bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link href="/" aria-label="Kriya Mattress home" className="inline-block">
            <Image src="/brand/kriya-logo.jpg" alt="Kriya Mattress · கிரியா மெத்தை" width={1024} height={560} className="h-16 w-auto rounded-xl object-contain sm:h-20" />
          </Link>
          <p className="mt-3 max-w-xs text-sm text-brand-charcoal-muted">Sleep Better, Wake Better.</p>
        </div>
        <div>
          <h2 className="text-sm font-black text-brand-charcoal">Explore</h2>
          <ul className="mt-3 space-y-2">
            {footerLinks.map((item) => (
              <li key={item.href}><Link href={item.href} className="text-sm text-brand-charcoal-muted hover:text-brand-green">{item.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-black text-brand-charcoal">Contact Kriya Mattress</h2>
          <p className="mt-3 text-sm text-brand-charcoal-muted">
            <a href="tel:+919677863862" className="font-semibold text-brand-green hover:underline">9677863862</a>
          </p>
          <p className="mt-1.5 text-sm text-brand-charcoal-muted">
            <a href="mailto:kriyamattress@gmail.com" className="hover:text-brand-green">kriyamattress@gmail.com</a>
          </p>
          <Link href="/enquiry" className="mt-3 inline-block text-sm font-bold text-brand-green hover:underline">Send a product enquiry</Link>
        </div>
      </div>
      <div className="border-t border-brand-ivory-dark px-4 py-4 text-center text-xs text-brand-charcoal-muted">
        © {new Date().getFullYear()} Kriya Mattress (கிரியா மெத்தை). All rights reserved.
      </div>
    </footer>
  );
}
