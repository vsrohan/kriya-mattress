import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Kriya Mattress',
  alternateName: 'கிரியா மெத்தை',
  url: 'https://kriyamattress.in',
  logo: 'https://kriyamattress.in/brand/kriya-logo.jpg',
  email: 'kriyamattress@gmail.com',
  telephone: '+91-9677863862'
};

export const metadata: Metadata = {
  metadataBase: new URL('https://kriyamattress.in'),
  title: {
    default: 'Kriya Mattress | Sleep Better, Wake Better',
    template: '%s | Kriya Mattress'
  },
  description: 'Explore Kriya Mattress products, sizes and listed prices. Contact our team with a product enquiry.',
  alternates: {
    canonical: '/'
  },
  openGraph: {
    type: 'website',
    siteName: 'Kriya Mattress',
    title: 'Kriya Mattress | Sleep Better, Wake Better',
    description: 'Explore Kriya Mattress products, sizes and listed prices.',
    url: 'https://kriyamattress.in',
    images: ['/brand/kriya-logo.jpg']
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  themeColor: '#145C38',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-brand-ivory text-brand-charcoal antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c') }} />
        <Header />
        <main className="min-h-[65vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
