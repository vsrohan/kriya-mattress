import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/'
    },
    sitemap: 'https://kriyamattress.in/sitemap.xml',
    host: 'https://kriyamattress.in'
  };
}
