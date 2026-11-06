import { STATIC_OFFICIAL_ARTISTS, ARTISTS } from '../data/artists';
import { getArtistSlug, SITE_DOMAIN } from './seo';

export type ChangeFrequency = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';

export interface SitemapEntry {
  url: string;
  lastModified?: string | Date;
  changeFrequency?: ChangeFrequency;
  priority?: number;
}

export const STATIC_CORE_ROUTES: SitemapEntry[] = [
  { url: `${SITE_DOMAIN}/`, changeFrequency: 'daily', priority: 1.0 },
  { url: `${SITE_DOMAIN}/management`, changeFrequency: 'weekly', priority: 0.9 },
  { url: `${SITE_DOMAIN}/actor-agency`, changeFrequency: 'weekly', priority: 0.85 },
  { url: `${SITE_DOMAIN}/actor-management-company`, changeFrequency: 'weekly', priority: 0.85 },
  { url: `${SITE_DOMAIN}/artists`, changeFrequency: 'weekly', priority: 0.9 },
  { url: `${SITE_DOMAIN}/audition`, changeFrequency: 'weekly', priority: 0.85 },
  { url: `${SITE_DOMAIN}/news`, changeFrequency: 'daily', priority: 0.8 },
  { url: `${SITE_DOMAIN}/contact`, changeFrequency: 'monthly', priority: 0.7 },
  { url: `${SITE_DOMAIN}/about`, changeFrequency: 'monthly', priority: 0.7 },
  { url: `${SITE_DOMAIN}/terms`, changeFrequency: 'monthly', priority: 0.5 },
  { url: `${SITE_DOMAIN}/privacy`, changeFrequency: 'monthly', priority: 0.5 },
];

/**
 * Standard Next.js App Router compatible sitemap generator.
 * Automatically resolves and includes all artists from data roster (actors.ts / database)
 * into /artists/[slug] URL entries without requiring manual sitemap edits.
 */
export default async function sitemap(): Promise<SitemapEntry[]> {
  const today = new Date().toISOString().split('T')[0];

  // Consolidate all available artists from static roster
  const allArtistsMap = new Map<string, string>();

  // Add from STATIC_OFFICIAL_ARTISTS and ARTISTS
  const combined = [...STATIC_OFFICIAL_ARTISTS, ...ARTISTS];
  for (const artist of combined) {
    const slug = getArtistSlug(artist);
    if (slug && !allArtistsMap.has(slug)) {
      allArtistsMap.set(slug, slug);
    }
  }

  // Build dynamic actor sitemap entries
  const actorEntries: SitemapEntry[] = Array.from(allArtistsMap.keys()).map((slug) => ({
    url: `${SITE_DOMAIN}/artists/${slug}`,
    lastModified: today,
    changeFrequency: 'weekly' as ChangeFrequency,
    priority: 0.8,
  }));

  // Return combined entries
  return [
    ...STATIC_CORE_ROUTES.map((route) => ({
      ...route,
      lastModified: today,
    })),
    ...actorEntries,
  ];
}

/**
 * Serializes standard SitemapEntry array into standard XML sitemap format
 */
export function generateSitemapXml(entries: SitemapEntry[]): string {
  const xmlItems = entries
    .map((item) => {
      const lastmod = item.lastModified
        ? `\n    <lastmod>${item.lastModified instanceof Date ? item.lastModified.toISOString().split('T')[0] : item.lastModified}</lastmod>`
        : '';
      const changefreq = item.changeFrequency
        ? `\n    <changefreq>${item.changeFrequency}</changefreq>`
        : '';
      const priority = typeof item.priority === 'number'
        ? `\n    <priority>${item.priority.toFixed(1)}</priority>`
        : '';

      return `  <url>\n    <loc>${item.url}</loc>${lastmod}${changefreq}${priority}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>\n`;
}

/**
 * Direct helper to get current sitemap XML string
 */
export async function getDynamicSitemapXml(): Promise<string> {
  const entries = await sitemap();
  return generateSitemapXml(entries);
}
