import React from 'react';
import { STATIC_OFFICIAL_ARTISTS, ARTISTS } from '../../../data/artists';
import { getArtistSlug, buildActorSEOData, generateActorJsonLd, SITE_DOMAIN } from '../../../lib/seo';
import type { Artist } from '../../../types';

export interface NextMetadata {
  title?: string;
  description?: string;
  alternates?: {
    canonical?: string;
  };
  openGraph?: {
    type?: string;
    title?: string;
    description?: string;
    url?: string;
    siteName?: string;
    images?: Array<{ url: string; alt?: string; width?: number; height?: number }>;
  };
  twitter?: {
    card?: string;
    title?: string;
    description?: string;
    images?: string[];
  };
}

interface PageProps {
  params: Promise<{ slug: string }> | { slug: string };
}

/**
 * Next.js App Router: Static Route Pre-generation
 * Pre-renders all known actor pages at build time.
 */
export async function generateStaticParams() {
  const combined = [...STATIC_OFFICIAL_ARTISTS, ...ARTISTS];
  const seen = new Set<string>();
  const params: { slug: string }[] = [];

  for (const artist of combined) {
    const slug = getArtistSlug(artist);
    if (slug && !seen.has(slug)) {
      seen.add(slug);
      params.push({ slug });
    }
  }

  return params;
}

/**
 * Next.js App Router: Dynamic Metadata Generator
 * Generates Title, Description, Canonical URL, OpenGraph, and Twitter Cards
 * dynamically based on the actor's profile data.
 */
export async function generateMetadata({ params }: PageProps): Promise<NextMetadata> {
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug.toLowerCase().trim();

  const combined = [...STATIC_OFFICIAL_ARTISTS, ...ARTISTS];
  const artist = combined.find((a) => getArtistSlug(a) === slug || a.id === `artist-${slug}` || a.id === slug);

  const seoData = buildActorSEOData(
    artist || {
      id: `artist-${slug}`,
      nameKo: slug,
      nameEn: slug.toUpperCase(),
    }
  );

  return {
    title: seoData.title,
    description: seoData.description,
    alternates: {
      canonical: seoData.canonical,
    },
    openGraph: {
      type: 'profile',
      title: seoData.title,
      description: seoData.description,
      url: seoData.canonical,
      siteName: 'TK MANAGEMENT',
      images: [
        {
          url: seoData.image,
          alt: seoData.alt,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoData.title,
      description: seoData.description,
      images: [seoData.image],
    },
  };
}

/**
 * Next.js App Router: Actor Detail Page Component
 * Renders the Schema.org JSON-LD structured data and actor profile view
 */
export default async function ActorPage({ params }: PageProps) {
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug.toLowerCase().trim();

  const combined = [...STATIC_OFFICIAL_ARTISTS, ...ARTISTS];
  const artist = combined.find((a) => getArtistSlug(a) === slug || a.id === `artist-${slug}` || a.id === slug);

  const seoData = buildActorSEOData(
    artist || {
      id: `artist-${slug}`,
      nameKo: slug,
      nameEn: slug.toUpperCase(),
    }
  );

  const jsonLd = generateActorJsonLd(artist || seoData);

  return (
    <>
      {/* Schema.org Person & BreadcrumbList JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen bg-[#0B0C10] text-[#E5E7EB] py-16 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <nav aria-label="Breadcrumb" className="text-xs text-gray-400 font-mono">
            <a href="/" className="hover:text-white">홈</a> &gt;{' '}
            <a href="/artists" className="hover:text-white">소속 배우</a> &gt;{' '}
            <span className="text-white">{seoData.nameKo}</span>
          </nav>
          <header className="border-b border-white/10 pb-6">
            <h1 className="text-3xl font-black text-white">{seoData.nameKo}</h1>
            <p className="text-xs font-mono text-sky-400 uppercase tracking-widest">{seoData.nameEn}</p>
            <p className="mt-3 text-sm text-gray-300 leading-relaxed">{seoData.description}</p>
          </header>
          {artist && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-[3/4] bg-black overflow-hidden border border-white/10">
                <img
                  src={seoData.image}
                  alt={seoData.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-4 text-xs font-mono">
                {artist.birth && <div><span className="text-gray-500">생년월일:</span> {artist.birth}</div>}
                {artist.height && <div><span className="text-gray-500">신장:</span> {artist.height}cm</div>}
                {artist.education && <div><span className="text-gray-500">학력:</span> {artist.education}</div>}
                {artist.agency && <div><span className="text-gray-500">소속사:</span> {artist.agency}</div>}
                {artist.bio && <div className="text-gray-300 font-sans leading-relaxed pt-4 border-t border-white/10">{artist.bio}</div>}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
