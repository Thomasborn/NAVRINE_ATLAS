import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/studio/intelligence'] },
    sitemap: 'https://atlas.navrine.com/sitemap.xml',
  };
}
