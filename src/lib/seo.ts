import { Artist } from '../types';

export const SITE_DOMAIN = 'https://www.tkm.kr';
export const DEFAULT_OG_IMAGE = 'https://www.tkm.kr/images/about/about-main.jpg';

export interface PageSEOConfig {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'profile';
  breadcrumbName?: string;
}

export interface ActorSEOData {
  nameKo: string;
  nameEn: string;
  slug: string;
  title: string;
  description: string;
  canonical: string;
  image: string;
  alt: string;
  gender: 'Female' | 'Male';
}

/**
 * Canonical unified mapping for official actor profile images.
 * Uses content-hashed filenames to completely eliminate browser, CDN, and SW caching issues.
 */
export const OFFICIAL_ACTOR_IMAGES: Record<string, string> = {
  'choi-eunseo': '/images/actors/choi-eunseo-v5-8fe5a05d.jpg',
  'lee-eunsoo': '/images/actors/lee-eunsoo-v5-26e9ac09.jpg',
  'park-minwook': '/images/actors/park-minwook-v5-973012cc.jpg',
  'park-hyunjin': '/images/actors/park-hyunjin-v5-d3cb5da4.jpg',
};

/**
 * Exact official actors roster (4 actors only)
 * Follows strict Title, Description, and Canonical templates specified by user
 */
export const OFFICIAL_ACTORS: Record<string, ActorSEOData> = {
  'choi-eunseo': {
    nameKo: '최은서',
    nameEn: 'CHOI EUN SEO',
    slug: 'choi-eunseo',
    title: '최은서 배우 프로필 | TK매니지먼트',
    description: '최은서 배우의 프로필과 활동 정보를 확인할 수 있습니다. TK매니지먼트 소속 배우 최은서(TK 최은서)의 주요 출연 작품과 캐스팅 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/artists/choi-eunseo`,
    image: `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES['choi-eunseo']}`,
    alt: 'TK매니지먼트 소속 배우 최은서 프로필',
    gender: 'Female',
  },
  'lee-eunsoo': {
    nameKo: '이은수',
    nameEn: 'LEE EUN SOO',
    slug: 'lee-eunsoo',
    title: '이은수 배우 프로필 | TK매니지먼트',
    description: '이은수 배우의 프로필과 활동 정보를 확인할 수 있습니다. TK매니지먼트 소속 배우 이은수(TK 이은수)의 주요 공연 경력과 캐스팅 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/artists/lee-eunsoo`,
    image: `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES['lee-eunsoo']}`,
    alt: 'TK매니지먼트 소속 배우 이은수 프로필',
    gender: 'Female',
  },
  'park-minwook': {
    nameKo: '박민욱',
    nameEn: 'PARK MIN WOOK',
    slug: 'park-minwook',
    title: '박민욱 배우 프로필 | TK매니지먼트',
    description: '박민욱 배우의 프로필과 활동 정보를 확인할 수 있습니다. 박민욱은 TK MANAGEMENT 소속 배우로 작품 활동과 다양한 캐스팅 기회를 통해 활동 영역을 넓혀가고 있습니다.',
    canonical: `${SITE_DOMAIN}/artists/park-minwook`,
    image: `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES['park-minwook']}`,
    alt: 'TK매니지먼트 소속 배우 박민욱 프로필',
    gender: 'Male',
  },
  'park-hyunjin': {
    nameKo: '박현진',
    nameEn: 'PARK HYUN JIN',
    slug: 'park-hyunjin',
    title: '박현진 배우 프로필 | TK매니지먼트',
    description: '박현진 배우의 프로필과 활동 정보를 확인할 수 있습니다. 박현진은 TK MANAGEMENT 소속 배우로 작품 활동과 다양한 캐스팅 기회를 통해 활동 영역을 넓혀가고 있습니다.',
    canonical: `${SITE_DOMAIN}/artists/park-hyunjin`,
    image: `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES['park-hyunjin']}`,
    alt: 'TK매니지먼트 소속 배우 박현진 프로필',
    gender: 'Female',
  },
};

export const OFFICIAL_SLUGS = Object.keys(OFFICIAL_ACTORS);

export function isOfficialSlug(slug: string): boolean {
  return OFFICIAL_SLUGS.includes((slug || '').toLowerCase().trim());
}

export const SEO_PAGE_CONFIGS: Record<string, PageSEOConfig> = {
  home: {
    title: 'TK매니지먼트 | 배우 매니지먼트·배우 소속사',
    description: 'TK매니지먼트는 배우의 가능성과 개성을 바탕으로 함께 성장하는 배우 매니지먼트입니다. 소속 배우, 배우 캐스팅, 신인배우 오디션 및 매니지먼트 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/`,
    ogTitle: 'TK매니지먼트 | 배우 매니지먼트·배우 소속사',
    ogDescription: 'TK매니지먼트는 배우의 가능성과 개성을 바탕으로 함께 성장하는 배우 매니지먼트입니다. 소속 배우, 배우 캐스팅, 신인배우 오디션 및 매니지먼트 정보를 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 공식 대표 이미지',
    ogType: 'website',
    breadcrumbName: '홈',
  },
  management: {
    title: '배우 매니지먼트 | TK매니지먼트',
    description: 'TK매니지먼트의 배우 매니지먼트 시스템을 안내합니다. 소속 배우 활동 지원, 배우 프로필 관리, 작품 캐스팅 및 신인배우 성장 지원을 체계적으로 수행합니다.',
    canonical: `${SITE_DOMAIN}/management`,
    ogTitle: '배우 매니지먼트 | TK매니지먼트',
    ogDescription: 'TK매니지먼트의 배우 매니지먼트 시스템을 안내합니다. 소속 배우 활동 지원, 배우 프로필 관리, 작품 캐스팅 및 신인배우 성장 지원을 체계적으로 수행합니다.',
    ogUrl: `${SITE_DOMAIN}/management`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: '배우 매니지먼트 TK매니지먼트',
    ogType: 'website',
    breadcrumbName: '배우 매니지먼트',
  },
  'actor-agency': {
    title: '배우 소속사 | TK매니지먼트',
    description: '배우 소속사 TK매니지먼트를 소개합니다. 배우 소속사의 역할, 신인배우가 소속사를 선택할 때 확인할 사항, 배우 프로필 준비와 오디션 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/actor-agency`,
    ogTitle: '배우 소속사 | TK매니지먼트',
    ogDescription: '배우 소속사 TK매니지먼트를 소개합니다. 배우 소속사의 역할, 신인배우가 소속사를 선택할 때 확인할 사항, 배우 프로필 준비와 오디션 정보를 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/actor-agency`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: '배우 소속사 TK매니지먼트',
    ogType: 'website',
    breadcrumbName: '배우 소속사',
  },
  'actor-management-company': {
    title: '배우 기획사 | TK매니지먼트',
    description: '배우 기획사 TK매니지먼트의 아티스트 기획과 배우 매니지먼트 운영 체계를 안내합니다. 제작사 캐스팅 협업 및 소속 배우 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/actor-management-company`,
    ogTitle: '배우 기획사 | TK매니지먼트',
    ogDescription: '배우 기획사 TK매니지먼트의 아티스트 기획과 배우 매니지먼트 운영 체계를 안내합니다. 제작사 캐스팅 협업 및 소속 배우 정보를 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/actor-management-company`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: '배우 기획사 TK매니지먼트',
    ogType: 'website',
    breadcrumbName: '배우 기획사',
  },
  artists: {
    title: 'TK매니지먼트 소속 배우 | 최은서·이은수·박민욱·박현진',
    description: 'TK매니지먼트 소속 배우 최은서, 이은수, 박민욱, 박현진의 프로필과 주요 경력 및 활동 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/artists`,
    ogTitle: 'TK매니지먼트 소속 배우 | 최은서·이은수·박민욱·박현진',
    ogDescription: 'TK매니지먼트 소속 배우 최은서, 이은수, 박민욱, 박현진의 프로필과 주요 경력 및 활동 정보를 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/artists`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 소속 배우',
    ogType: 'website',
    breadcrumbName: '소속 배우',
  },
  audition: {
    title: 'TK매니지먼트 신인배우 오디션 | 배우 모집',
    description: 'TK매니지먼트 신인배우 오디션 안내. 배우 모집, 지원 방법, 제출 자료 및 오디션 진행 과정을 확인하고 새로운 배우의 가능성을 TK매니지먼트와 함께 시작하세요.',
    canonical: `${SITE_DOMAIN}/audition`,
    ogTitle: 'TK매니지먼트 신인배우 오디션 | 배우 모집',
    ogDescription: 'TK매니지먼트 신인배우 오디션 안내. 배우 모집, 지원 방법, 제출 자료 및 오디션 진행 과정을 확인하고 새로운 배우의 가능성을 TK매니지먼트와 함께 시작하세요.',
    ogUrl: `${SITE_DOMAIN}/audition`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 신인배우 오디션',
    ogType: 'website',
    breadcrumbName: '신인배우 오디션',
  },
  news: {
    title: 'TK매니지먼트 NEWS | 배우·캐스팅·오디션 소식',
    description: 'TK매니지먼트의 배우 활동, 캐스팅, 오디션, 패션 및 엔터테인먼트 관련 최신 소식을 확인하세요.',
    canonical: `${SITE_DOMAIN}/news`,
    ogTitle: 'TK매니지먼트 NEWS | 배우·캐스팅·오디션 소식',
    ogDescription: 'TK매니지먼트의 배우 활동, 캐스팅, 오디션, 패션 및 엔터테인먼트 관련 최신 소식을 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/news`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 뉴스',
    ogType: 'website',
    breadcrumbName: '뉴스',
  },
  contact: {
    title: 'TK매니지먼트 | 배우 캐스팅·매니지먼트 문의',
    description: 'TK매니지먼트의 배우 캐스팅, 매니지먼트 및 비즈니스 관련 문의 정보를 확인하세요.',
    canonical: `${SITE_DOMAIN}/contact`,
    ogTitle: 'TK매니지먼트 | 배우 캐스팅·매니지먼트 문의',
    ogDescription: 'TK매니지먼트의 배우 캐스팅, 매니지먼트 및 비즈니스 관련 문의 정보를 확인하세요.',
    ogUrl: `${SITE_DOMAIN}/contact`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 문의',
    ogType: 'website',
    breadcrumbName: '문의',
  },
  about: {
    title: 'TK매니지먼트 | 배우 매니지먼트 회사 소개',
    description: 'TK매니지먼트는 배우의 가능성을 발굴하고 체계적인 매니지먼트를 통해 새로운 기회를 만들어가는 배우 전문 매니지먼트입니다.',
    canonical: `${SITE_DOMAIN}/about`,
    ogTitle: 'TK매니지먼트 | 배우 매니지먼트 회사 소개',
    ogDescription: 'TK매니지먼트는 배우의 가능성을 발굴하고 체계적인 매니지먼트를 통해 새로운 기회를 만들어가는 배우 전문 매니지먼트입니다.',
    ogUrl: `${SITE_DOMAIN}/about`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트 소개',
    ogType: 'website',
    breadcrumbName: '회사 소개',
  },
  terms: {
    title: 'TK MANAGEMENT 이용약관',
    description: 'TK MANAGEMENT 홈페이지 이용약관입니다. 사이트 이용에 관한 권리와 의무, 오디션 및 문의 서비스 이용에 관한 사항을 안내합니다.',
    canonical: `${SITE_DOMAIN}/terms`,
    ogTitle: 'TK MANAGEMENT 이용약관',
    ogDescription: 'TK MANAGEMENT 홈페이지 이용약관입니다. 사이트 이용에 관한 권리와 의무, 오디션 및 문의 서비스 이용에 관한 사항을 안내합니다.',
    ogUrl: `${SITE_DOMAIN}/terms`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK MANAGEMENT 이용약관',
    ogType: 'website',
    breadcrumbName: '이용약관',
  },
  privacy: {
    title: 'TK MANAGEMENT 개인정보처리방침',
    description: 'TK MANAGEMENT의 개인정보처리방침입니다. 오디션 지원 및 문의 과정에서의 개인정보 처리 목적과 보유기간, 이용자의 권리 및 개인정보 보호 관련 사항을 안내합니다.',
    canonical: `${SITE_DOMAIN}/privacy`,
    ogTitle: 'TK MANAGEMENT 개인정보처리방침',
    ogDescription: 'TK MANAGEMENT의 개인정보처리방침입니다. 오디션 지원 및 문의 과정에서의 개인정보 처리 목적과 보유기간, 이용자의 권리 및 개인정보 보호 관련 사항을 안내합니다.',
    ogUrl: `${SITE_DOMAIN}/privacy`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK MANAGEMENT 개인정보처리방침',
    ogType: 'website',
    breadcrumbName: '개인정보처리방침',
  },
  notFound: {
    title: '404 Not Found | TK매니지먼트',
    description: '요청하신 페이지를 찾을 수 없습니다. TK매니지먼트 공식 웹사이트로 이동하세요.',
    canonical: `${SITE_DOMAIN}/`,
    ogTitle: '404 Not Found | TK매니지먼트',
    ogDescription: '요청하신 페이지를 찾을 수 없습니다.',
    ogUrl: `${SITE_DOMAIN}/`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'TK매니지먼트',
    ogType: 'website',
    breadcrumbName: '페이지를 찾을 수 없습니다',
  },
};

/**
 * Returns canonical slug for URL path (e.g. 'artist-park-minwook' -> 'park-minwook')
 */
export function getArtistSlug(artist: Artist): string {
  const nameEnLower = (artist.nameEn || '').toLowerCase().trim();
  const nameKo = artist.nameKo || '';

  if (nameKo.includes('최은서') || nameEnLower.includes('eunseo')) {
    return 'choi-eunseo';
  }
  if (nameKo.includes('이은수') || nameEnLower.includes('eunsoo') || nameEnLower.includes('eunsu')) {
    return 'lee-eunsoo';
  }
  if (nameKo.includes('박민욱') || nameEnLower.includes('minwook')) {
    return 'park-minwook';
  }
  if (nameKo.includes('박현진') || nameEnLower.includes('hyunjin')) {
    return 'park-hyunjin';
  }

  // Fallback slug from english name or sanitized id if valid
  if (artist.nameEn) {
    const slug = artist.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (slug) return slug;
  }
  const cleanId = (artist.id || '').replace(/^artist-/, '');
  if (cleanId) return cleanId;

  return '';
}

/**
 * Maps a slug back to a canonical artist ID for lookup
 * Strictly matches only the 4 official actors
 */
export function mapSlugToArtistId(slug: string): string {
  const s = (slug || '').toLowerCase().trim();
  if (s === 'choi-eunseo' || s === 'eunseo' || s.includes('최은서')) {
    return 'artist-choi-eunseo';
  }
  if (s === 'lee-eunsoo' || s === 'lee-eunsu' || s === 'eunsoo' || s === 'eunsu' || s.includes('이은수')) {
    return 'artist-lee-eunsoo';
  }
  if (s === 'park-minwook' || s === 'minwook' || s.includes('박민욱')) {
    return 'artist-park-minwook';
  }
  if (s === 'park-hyunjin' || s === 'hyunjin' || s.includes('박현진')) {
    return 'artist-park-hyunjin';
  }
  return '';
}

/**
 * Returns actor-specific SEO metadata strictly matching official specifications
/**
 * Generates dynamic SEO metadata for any artist (official or newly added).
 * If the artist is one of the verified official actors, starts from their official metadata.
 * For newly added or updated actors, dynamically generates appropriate titles, descriptions,
 * canonical URLs, OpenGraph images, and Schema.org properties based on the artist's profile data.
 */
export function buildActorSEOData(artist: Partial<Artist> | null | undefined): ActorSEOData {
  if (!artist) {
    return {
      nameKo: '소속 배우',
      nameEn: 'ARTIST',
      slug: 'artists',
      title: '소속 배우 프로필 | TK매니지먼트',
      description: 'TK매니지먼트 소속 배우의 프로필과 활동 정보를 확인할 수 있습니다.',
      canonical: `${SITE_DOMAIN}/artists`,
      image: DEFAULT_OG_IMAGE,
      alt: 'TK매니지먼트 소속 배우',
      gender: 'Female',
    };
  }

  const slug = getArtistSlug(artist as Artist) || (artist.id ? artist.id.replace(/^artist-/, '') : '').toLowerCase().trim();
  const official = OFFICIAL_ACTORS[slug];

  const nameKo = (artist.nameKo || official?.nameKo || '소속 배우').trim();
  const nameEn = (artist.nameEn || official?.nameEn || 'ARTIST').trim().toUpperCase();
  const gender = (artist.gender === 'Male' || official?.gender === 'Male') ? 'Male' : 'Female';

  // Determine photo URL
  const rawPhoto = artist.profileImageUrl || artist.image || artist.profileImage || null;
  let photoUrl = official?.image || DEFAULT_OG_IMAGE;
  if (rawPhoto && (rawPhoto.startsWith('https://') || rawPhoto.startsWith('http://'))) {
    photoUrl = rawPhoto;
  } else if (rawPhoto && rawPhoto.startsWith('/')) {
    photoUrl = `${SITE_DOMAIN}${rawPhoto}`;
  } else if (slug in OFFICIAL_ACTOR_IMAGES) {
    photoUrl = `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES[slug]}`;
  }

  const title = official?.title || `${nameKo} 배우 프로필 | TK매니지먼트`;

  let description = official?.description;
  if (!description) {
    if (artist.bio && artist.bio.trim().length > 10) {
      const cleanBio = artist.bio.replace(/[\r\n]+/g, ' ').trim();
      description = `${nameKo} 배우의 프로필과 활동 정보를 확인할 수 있습니다. ${cleanBio.slice(0, 110)}${cleanBio.length > 110 ? '...' : ''} TK MANAGEMENT 소속 배우 ${nameKo}의 캐스팅 정보를 확인하세요.`;
    } else {
      description = `${nameKo} 배우의 프로필과 활동 정보를 확인할 수 있습니다. TK매니지먼트 소속 배우 ${nameKo}(TK ${nameKo})의 주요 출연 작품과 캐스팅 정보를 확인하세요.`;
    }
  }

  const canonical = `${SITE_DOMAIN}/artists/${slug}`;
  const alt = `TK매니지먼트 소속 배우 ${nameKo} 프로필`;

  return {
    nameKo,
    nameEn,
    slug,
    title,
    description,
    canonical,
    image: photoUrl,
    alt,
    gender,
  };
}

/**
 * Generates Schema.org Person, WebPage / ProfilePage, and BreadcrumbList structured data for an actor
 */
export function generateActorJsonLd(artist: Artist | ActorSEOData, extraArtistInfo?: Artist | null): object {
  const seoData = 'slug' in artist && 'canonical' in artist
    ? (artist as ActorSEOData)
    : buildActorSEOData(artist as Artist);

  const artistObj = extraArtistInfo || (('gender' in artist && 'nameKo' in artist && !('canonical' in artist)) ? (artist as Artist) : null);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${seoData.canonical}#person`,
        "name": seoData.nameKo,
        "alternateName": [
          seoData.nameEn,
          `${seoData.nameKo} 배우`,
          `TK ${seoData.nameKo}`,
          `${seoData.nameKo} 프로필`
        ],
        "url": seoData.canonical,
        "image": seoData.image,
        "jobTitle": "배우 (Actor)",
        "description": seoData.description,
        "worksFor": {
          "@type": "Organization",
          "@id": `${SITE_DOMAIN}/#organization`,
          "name": "TK매니지먼트",
          "alternateName": ["TK MANAGEMENT", "티케이매니지먼트", "tkmanagement", "㈜TK Company"],
          "url": `${SITE_DOMAIN}/`
        },
        ...(artistObj?.birth ? { "birthDate": artistObj.birth.replace(/\./g, '-') } : {}),
        ...(artistObj?.height ? { "height": `${artistObj.height} cm` } : {}),
        ...(artistObj?.education ? { "alumniOf": artistObj.education } : {}),
      },
      {
        "@type": "ProfilePage",
        "@id": `${seoData.canonical}#webpage`,
        "name": seoData.title,
        "url": seoData.canonical,
        "description": seoData.description,
        "mainEntity": {
          "@id": `${seoData.canonical}#person`
        },
        "isPartOf": {
          "@type": "WebSite",
          "@id": `${SITE_DOMAIN}/#website`,
          "name": "TK매니지먼트",
          "url": `${SITE_DOMAIN}/`
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${seoData.canonical}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "홈",
            "item": `${SITE_DOMAIN}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "소속 배우",
            "item": `${SITE_DOMAIN}/artists`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": seoData.nameKo,
            "item": seoData.canonical
          }
        ]
      }
    ]
  };
}

/**
 * Generates Schema.org ItemList schema for the roster of all artists
 */
export function generateArtistsRosterJsonLd(artists: Artist[]): object {
  const items = artists.map((artist, idx) => {
    const slug = getArtistSlug(artist);
    const photo = artist.profileImageUrl || artist.image || artist.profileImage || (slug in OFFICIAL_ACTOR_IMAGES ? `${SITE_DOMAIN}${OFFICIAL_ACTOR_IMAGES[slug]}` : DEFAULT_OG_IMAGE);
    return {
      "@type": "ListItem",
      "position": idx + 1,
      "item": {
        "@type": "Person",
        "name": artist.nameKo,
        "alternateName": artist.nameEn,
        "url": `${SITE_DOMAIN}/artists/${slug}`,
        "image": photo,
        "jobTitle": "배우 (Actor)",
        "worksFor": {
          "@type": "Organization",
          "name": "TK매니지먼트",
          "url": `${SITE_DOMAIN}/`
        }
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_DOMAIN}/artists#collection`,
        "name": "TK매니지먼트 소속 배우",
        "url": `${SITE_DOMAIN}/artists`,
        "description": "TK매니지먼트 소속 배우들의 프로필과 활동 정보입니다.",
        "mainEntity": {
          "@type": "ItemList",
          "name": "TK MANAGEMENT 소속 아티스트 명단",
          "numberOfItems": artists.length,
          "itemListElement": items
        }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_DOMAIN}/artists#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "홈",
            "item": `${SITE_DOMAIN}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "소속 배우",
            "item": `${SITE_DOMAIN}/artists`
          }
        ]
      }
    ]
  };
}

/**
 * Returns actor-specific SEO metadata matching official specifications or dynamically generated for new actors
 */
export function getArtistSEOConfig(
  artistOrSlug: Artist | string,
  availableArtists?: Artist[]
): PageSEOConfig | null {
  let slug = '';
  let artistObj: Artist | null = null;

  if (typeof artistOrSlug === 'string') {
    slug = artistOrSlug.toLowerCase().trim();
    if (availableArtists && availableArtists.length > 0) {
      artistObj = availableArtists.find(
        (a) =>
          getArtistSlug(a) === slug ||
          (a.id && a.id.toLowerCase() === slug) ||
          (a.id && a.id.toLowerCase() === `artist-${slug}`) ||
          (a.nameKo && a.nameKo === slug)
      ) || null;
    }
  } else {
    artistObj = artistOrSlug;
    slug = getArtistSlug(artistOrSlug);
  }

  // Check official static actor mapping
  if (OFFICIAL_ACTORS[slug]) {
    const officialData = OFFICIAL_ACTORS[slug];
    const dynamicPhoto = artistObj?.profileImageUrl || artistObj?.image || artistObj?.profileImage;
    const photoUrl = dynamicPhoto && dynamicPhoto.startsWith('https://') ? dynamicPhoto : officialData.image;

    return {
      title: officialData.title,
      description: officialData.description,
      canonical: officialData.canonical,
      ogTitle: officialData.title,
      ogDescription: officialData.description,
      ogUrl: officialData.canonical,
      ogImage: photoUrl,
      ogImageAlt: officialData.title,
      ogType: 'profile',
      breadcrumbName: officialData.nameKo,
    };
  }

  // Dynamic generation for any newly added actor
  if (artistObj) {
    const seoData = buildActorSEOData(artistObj);
    return {
      title: seoData.title,
      description: seoData.description,
      canonical: seoData.canonical,
      ogTitle: seoData.title,
      ogDescription: seoData.description,
      ogUrl: seoData.canonical,
      ogImage: seoData.image,
      ogImageAlt: seoData.title,
      ogType: 'profile',
      breadcrumbName: seoData.nameKo,
    };
  }

  return null;
}

/**
 * Helper to dynamically update HTML meta tags and document.title
 */
function setOrCreateMeta(selector: string, attrName: string, attrValue: string, content: string) {
  let element = document.querySelector(selector) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setOrCreateCanonical(canonicalUrl: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);
}

/**
 * Dynamically injects or updates JSON-LD structured data for BreadcrumbList, WebPage, and Person
 */
function updateDynamicJsonLd(schema: object) {
  // Remove static pre-rendered JSON-LD blocks if present so there is no duplication after hydration
  const prerenderedActorJsonLd = document.getElementById('actor-jsonld');
  if (prerenderedActorJsonLd) prerenderedActorJsonLd.remove();
  const prerenderedSectionJsonLd = document.getElementById('section-jsonld');
  if (prerenderedSectionJsonLd) prerenderedSectionJsonLd.remove();

  const scriptId = 'tk-dynamic-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema, null, 2);
}

/**
 * Applies full technical SEO for any view / artist selection
 */
export function applyPageSEO(
  view: string,
  artistOrSlug?: Artist | string | null,
  availableArtists?: Artist[]
) {
  if (typeof document === 'undefined') return;

  let config: PageSEOConfig;
  let dynamicSchema: object | null = null;

  if (artistOrSlug) {
    const actorConfig = getArtistSEOConfig(artistOrSlug, availableArtists);
    const artistObj = typeof artistOrSlug === 'object' ? artistOrSlug : null;

    if (actorConfig) {
      config = actorConfig;
      dynamicSchema = generateActorJsonLd(artistObj || {
        nameKo: actorConfig.breadcrumbName || '배우',
        nameEn: 'ARTIST',
        slug: typeof artistOrSlug === 'string' ? artistOrSlug : getArtistSlug(artistOrSlug),
        title: actorConfig.title,
        description: actorConfig.description,
        canonical: actorConfig.canonical,
        image: actorConfig.ogImage || DEFAULT_OG_IMAGE,
        alt: actorConfig.ogImageAlt || actorConfig.title,
        gender: 'Female',
      }, artistObj);
    } else {
      // Unknown actor slug -> 404 SEO
      config = SEO_PAGE_CONFIGS.notFound;
      dynamicSchema = null;
    }
  } else if (view === 'artists' && availableArtists) {
    const activeNames = availableArtists
      .filter((a) => a.isActive !== false && a.nameKo)
      .map((a) => a.nameKo);
    config = activeNames.length > 0
      ? {
          ...SEO_PAGE_CONFIGS.artists,
          title: `TK매니지먼트 소속 배우 | ${activeNames.join('·')}`,
          description: `TK매니지먼트 소속 배우 ${activeNames.join(', ')}의 프로필과 주요 경력 및 활동 정보를 확인하세요.`,
          ogTitle: `TK매니지먼트 소속 배우 | ${activeNames.join('·')}`,
          ogDescription: `TK매니지먼트 소속 배우 ${activeNames.join(', ')}의 프로필과 주요 경력 및 활동 정보를 확인하세요.`,
        }
      : {
          ...SEO_PAGE_CONFIGS.artists,
          title: 'TK매니지먼트 소속 배우',
          description: 'TK매니지먼트 소속 배우의 프로필과 주요 경력 및 활동 정보를 확인하세요.',
          ogTitle: 'TK매니지먼트 소속 배우',
          ogDescription: 'TK매니지먼트 소속 배우의 프로필과 주요 경력 및 활동 정보를 확인하세요.',
        };
    dynamicSchema = generateArtistsRosterJsonLd(availableArtists.filter((a) => a.isActive !== false));
  } else {
    config = SEO_PAGE_CONFIGS[view] || SEO_PAGE_CONFIGS.home;

    if (view && view !== 'home' && config.breadcrumbName) {
      dynamicSchema = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${config.canonical}#webpage`,
            "name": config.title,
            "url": config.canonical,
            "description": config.description,
            "isPartOf": {
              "@type": "WebSite",
              "@id": `${SITE_DOMAIN}/#website`,
              "name": "TK매니지먼트",
              "url": `${SITE_DOMAIN}/`
            }
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${config.canonical}#breadcrumb`,
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "홈",
                "item": `${SITE_DOMAIN}/`
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": config.breadcrumbName,
                "item": config.canonical
              }
            ]
          }
        ]
      };
    } else {
      dynamicSchema = null;
    }
  }

  // 1. Update Title
  document.title = config.title;

  // 2. Update Meta Description
  setOrCreateMeta('meta[name="description"]', 'name', 'description', config.description);

  // 3. Update Canonical URL
  setOrCreateCanonical(config.canonical);

  // 4. Update OpenGraph Tags
  setOrCreateMeta('meta[property="og:type"]', 'property', 'og:type', config.ogType || 'website');
  setOrCreateMeta('meta[property="og:title"]', 'property', 'og:title', config.ogTitle);
  setOrCreateMeta('meta[property="og:description"]', 'property', 'og:description', config.ogDescription);
  setOrCreateMeta('meta[property="og:url"]', 'property', 'og:url', config.ogUrl);
  if (config.ogImage) {
    setOrCreateMeta('meta[property="og:image"]', 'property', 'og:image', config.ogImage);
  }
  if (config.ogImageAlt) {
    setOrCreateMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', config.ogImageAlt);
  }

  // 5. Update Twitter Card Tags
  setOrCreateMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setOrCreateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.ogTitle);
  setOrCreateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', config.ogDescription);
  if (config.ogImage) {
    setOrCreateMeta('meta[name="twitter:image"]', 'name', 'twitter:image', config.ogImage);
  }

  // 6. Update Dynamic JSON-LD structured data
  if (dynamicSchema) {
    updateDynamicJsonLd(dynamicSchema);
  } else {
    const existing = document.getElementById('tk-dynamic-jsonld');
    if (existing) existing.remove();
    const prerenderedActorJsonLd = document.getElementById('actor-jsonld');
    if (prerenderedActorJsonLd) prerenderedActorJsonLd.remove();
    const prerenderedSectionJsonLd = document.getElementById('section-jsonld');
    if (prerenderedSectionJsonLd) prerenderedSectionJsonLd.remove();
  }
}
