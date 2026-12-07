import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ArtistsSection } from './components/ArtistsSection';
import { ArtistModal } from './components/ArtistModal';
import { AuditionSection } from './components/AuditionSection';
import { NewsSection } from './components/NewsSection';
import { ContactSection } from './components/ContactSection';
import { TermsView } from './components/TermsView';
import { PrivacyView } from './components/PrivacyView';
import { SeoGuideView, SeoGuidePageType } from './components/SeoGuideView';
import { Footer } from './components/Footer';
import { ProfilePrintSheet } from './components/ProfilePrintSheet';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminAuthModal } from './components/AdminAuthModal';
import { Artist, NewsArticle, CompanyInfo } from './types';
import { ARTISTS, STATIC_OFFICIAL_ARTISTS } from './data/artists';
import { NEWS_ARTICLES } from './data/news';
import { subscribeArtists, getCachedArtistBySlug } from './services/artistService';
import { subscribeNews } from './services/newsService';
import { subscribeCompanyInfo, DEFAULT_COMPANY_INFO } from './services/companyService';
import { applyPageSEO, getArtistSlug, mapSlugToArtistId, isOfficialSlug, OFFICIAL_ACTORS, OFFICIAL_ACTOR_IMAGES } from './lib/seo';

type ActiveMobileView = 'home' | 'about' | 'audition' | 'contact' | 'terms' | 'privacy' | 'management' | 'actor-agency' | 'actor-management-company';

/**
 * Synchronously extracts and resolves the route on Frame 0 before any DOM rendering.
 * Strictly guarantees zero flash of incorrect/default actor when direct accessing an actor URL.
 */
export function resolveInitialRoute(): {
  slug: string | null;
  artist: Artist | null;
  isNotFound: boolean;
  activeSection: string;
} {
  if (typeof window === 'undefined') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'hero' };
  }

  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
  const hash = window.location.hash || '';

  // 1. Direct actor route /artists/:slug
  if (pathname.startsWith('/artists/')) {
    const rawSlug = pathname.replace('/artists/', '').split('/')[0].trim().toLowerCase();
    if (!rawSlug) {
      return { slug: null, artist: null, isNotFound: false, activeSection: 'artists' };
    }

    const canonicalId = mapSlugToArtistId(rawSlug);
    const cached = getCachedArtistBySlug(rawSlug);
    const staticMatch = STATIC_OFFICIAL_ARTISTS.find(
      a => getArtistSlug(a) === rawSlug || a.id === canonicalId || a.id === `artist-${rawSlug}` || a.id === rawSlug
    );
    if (staticMatch) {
      const mergedInitial: Artist = cached
        ? {
            ...staticMatch,
            ...cached,
            id: staticMatch.id,
            nameKo: staticMatch.nameKo,
            nameEn: staticMatch.nameEn,
            galleryImages:
              cached.galleryImages && cached.galleryImages.length > 0
                ? cached.galleryImages
                : staticMatch.galleryImages || [],
          }
        : staticMatch;
      return { slug: rawSlug, artist: mergedInitial, isNotFound: false, activeSection: 'artists' };
    }

    if (cached && cached.isActive !== false) {
      return { slug: rawSlug, artist: cached, isNotFound: false, activeSection: 'artists' };
    }

    const official = OFFICIAL_ACTORS[rawSlug];
    if (official) {
      const initialArtist: Artist = {
        id: canonicalId || `artist-${rawSlug}`,
        nameKo: official.nameKo,
        nameEn: official.nameEn,
        profileImageUrl: official.image,
        image: official.image,
        gender: official.gender,
        bio: official.description,
        filmography: [],
        galleryImages: [],
        isActive: true,
      };
      return { slug: rawSlug, artist: initialArtist, isNotFound: false, activeSection: 'artists' };
    }

    // For newly added actors not yet in static/cache, allow subscription to resolve it seamlessly
    return { slug: rawSlug, artist: null, isNotFound: false, activeSection: 'artists' };
  }

  // 2. Legacy hash #artist/...
  if (hash.startsWith('#artist/')) {
    const rawId = hash.replace('#artist/', '').split('/')[0].trim().toLowerCase();
    if (rawId) {
      const canonicalId = mapSlugToArtistId(rawId);
      const rawSlug = getArtistSlug({ id: canonicalId } as Artist) || rawId;
      if (isOfficialSlug(rawSlug)) {
        const cached = getCachedArtistBySlug(rawSlug);
        if (cached) {
          return { slug: rawSlug, artist: cached, isNotFound: false, activeSection: 'artists' };
        }
        const official = OFFICIAL_ACTORS[rawSlug];
        if (official) {
          const initialArtist: Artist = {
            id: canonicalId || `artist-${rawSlug}`,
            nameKo: official.nameKo,
            nameEn: official.nameEn,
            profileImageUrl: official.image,
            image: official.image,
            gender: official.gender,
            bio: official.description,
            filmography: [],
            galleryImages: [],
            isActive: true,
          };
          return { slug: rawSlug, artist: initialArtist, isNotFound: false, activeSection: 'artists' };
        }
      }
      return { slug: rawId, artist: null, isNotFound: true, activeSection: 'artists' };
    }
  }

  // 3. Section routes
  if (pathname === '/artists' || hash === '#artists') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'artists' };
  }
  if (pathname === '/audition' || hash === '#audition') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'audition' };
  }
  if (pathname === '/news' || hash === '#news') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'news' };
  }
  if (pathname === '/contact' || hash === '#contact') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'contact' };
  }
  if (pathname === '/about' || hash === '#about') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'about' };
  }
  if (pathname === '/terms' || hash === '#terms') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'terms' };
  }
  if (pathname === '/privacy' || hash === '#privacy') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'privacy' };
  }
  if (pathname === '/management' || hash === '#management') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'management' };
  }
  if (pathname === '/actor-agency' || hash === '#actor-agency') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'actor-agency' };
  }
  if (pathname === '/actor-management-company' || hash === '#actor-management-company') {
    return { slug: null, artist: null, isNotFound: false, activeSection: 'actor-management-company' };
  }

  return { slug: null, artist: null, isNotFound: false, activeSection: 'hero' };
}

export default function App() {
  const initialRoute = useMemo(() => resolveInitialRoute(), []);

  const [artists, setArtists] = useState<Artist[]>(ARTISTS);
  const [newsList, setNewsList] = useState<NewsArticle[]>(NEWS_ARTICLES);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(DEFAULT_COMPANY_INFO);
  const [activeSection, setActiveSection] = useState<string>(() => initialRoute.activeSection);
  const [canonicalView, setCanonicalView] = useState<string>(() =>
    initialRoute.activeSection === 'hero' ? 'home' : initialRoute.activeSection
  );

  // Mobile dedicated view state ('home' | 'about' | 'audition' | 'contact' | 'terms' | 'privacy' | 'management' | 'actor-agency' | 'actor-management-company')
  const [activeMobileView, setActiveMobileView] = useState<ActiveMobileView>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      const sec = initialRoute.activeSection;
      if (
        sec === 'about' ||
        sec === 'audition' ||
        sec === 'contact' ||
        sec === 'terms' ||
        sec === 'privacy' ||
        sec === 'management' ||
        sec === 'actor-agency' ||
        sec === 'actor-management-company'
      ) {
        return sec;
      }
    }
    return 'home';
  });
  const [savedScrollPos, setSavedScrollPos] = useState<number>(0);

  // Responsive device breakpoint tracking (<768px matches Tailwind md:)
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });

  // Modals & Selection State - Initialized synchronously on Frame 0
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(() => initialRoute.artist);
  const [printArtist, setPrintArtist] = useState<Artist | null>(null);
  const [preselectedActorForContact, setPreselectedActorForContact] = useState<Artist | null>(null);
  const [isNotFound, setIsNotFound] = useState<boolean>(() => initialRoute.isNotFound);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setActiveMobileView('home');
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initial URL routing and deep-linking (supports /artists, /artists/:slug, /audition, /news, /contact, /about, and legacy hashes)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname.replace(/\/$/, '') || '/';
    const hash = window.location.hash;
    const isCurrentMobile = window.innerWidth < 768;

    // 1. Direct actor profile path e.g. /artists/choi-eunseo or #artist/artist-choi-eunseo
    if (pathname.startsWith('/artists/')) {
      const slug = pathname.replace('/artists/', '').trim();
      if (!slug) {
        setActiveSection('artists');
        setTimeout(() => {
          document.getElementById('artists')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
        return;
      }

      if (isOfficialSlug(slug)) {
        setIsNotFound(false);
        const canonicalId = mapSlugToArtistId(slug);
        const found = artists.find(
          a => a.id === canonicalId || getArtistSlug(a) === slug || (a.nameKo && slug.includes(a.nameKo))
        );
        if (found) {
          if (found.isActive === false) {
            setSelectedArtist(null);
            setIsNotFound(true);
            return;
          }
          setSelectedArtist(found);
          setActiveSection('artists');
          return;
        } else {
          // If selectedArtist is already set for this slug (from synchronous Frame 0 initialRoute), keep it!
          if (selectedArtist && (getArtistSlug(selectedArtist) === slug || selectedArtist.id === canonicalId)) {
            setActiveSection('artists');
            return;
          }

          const official = OFFICIAL_ACTORS[slug];
          if (official) {
            const preliminaryArtist: Artist = {
              id: canonicalId || `artist-${slug}`,
              nameKo: official.nameKo,
              nameEn: official.nameEn,
              profileImageUrl: official.image,
              image: official.image,
              gender: official.gender,
              bio: official.description,
              filmography: [],
              galleryImages: [],
              isActive: true,
            };
            setSelectedArtist(preliminaryArtist);
            setActiveSection('artists');
            return;
          }
        }
      } else {
        const found = artists.find(
          a => a.id === slug || a.id === `artist-${slug}` || getArtistSlug(a) === slug || (a.nameKo && slug.includes(a.nameKo))
        );
        if (found && found.isActive !== false) {
          setIsNotFound(false);
          setSelectedArtist(found);
          setActiveSection('artists');
          return;
        }
        // Unknown actor slug or private actor -> 404
        setSelectedArtist(null);
        setIsNotFound(true);
        return;
      }
    } else if (hash.startsWith('#artist/')) {
      const artistId = hash.replace('#artist/', '').trim();
      const canonicalId = mapSlugToArtistId(artistId);
      const found = artists.find(a => a.id === canonicalId || a.id === artistId || getArtistSlug(a) === artistId);
      if (found) {
        setSelectedArtist(found);
        setActiveSection('artists');
        return;
      }
    }

    // 2. Direct section paths
    if (pathname === '/artists' || hash === '#artists') {
      setCanonicalView('artists');
      setActiveSection('artists');
      setTimeout(() => {
        document.getElementById('artists')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (pathname === '/audition' || hash === '#audition') {
      setCanonicalView('audition');
      if (isCurrentMobile) {
        setActiveMobileView('audition');
      } else {
        setActiveSection('audition');
        setTimeout(() => {
          document.getElementById('audition')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else if (pathname === '/news' || hash === '#news') {
      setCanonicalView('news');
      setActiveSection('news');
      setTimeout(() => {
        document.getElementById('news')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (pathname === '/contact' || hash === '#contact') {
      setCanonicalView('contact');
      if (isCurrentMobile) {
        setActiveMobileView('contact');
      } else {
        setActiveSection('contact');
        setTimeout(() => {
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else if (pathname === '/about' || hash === '#about') {
      setCanonicalView('about');
      if (isCurrentMobile) {
        setActiveMobileView('about');
      } else {
        setActiveSection('about');
        setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else if (pathname === '/terms' || hash === '#terms') {
      setCanonicalView('terms');
      if (isCurrentMobile) {
        setActiveMobileView('terms');
      } else {
        setActiveSection('terms');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (pathname === '/privacy' || hash === '#privacy') {
      setCanonicalView('privacy');
      if (isCurrentMobile) {
        setActiveMobileView('privacy');
      } else {
        setActiveSection('privacy');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (pathname === '/management' || hash === '#management') {
      setCanonicalView('management');
      if (isCurrentMobile) {
        setActiveMobileView('management');
      } else {
        setActiveSection('management');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (pathname === '/actor-agency' || hash === '#actor-agency') {
      setCanonicalView('actor-agency');
      if (isCurrentMobile) {
        setActiveMobileView('actor-agency');
      } else {
        setActiveSection('actor-agency');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (pathname === '/actor-management-company' || hash === '#actor-management-company') {
      setCanonicalView('actor-management-company');
      if (isCurrentMobile) {
        setActiveMobileView('actor-management-company');
      } else {
        setActiveSection('actor-management-company');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else {
      setCanonicalView('home');
    }
  }, [artists]);

  // Dynamic SEO Synchronization
  useEffect(() => {
    if (isNotFound) {
      applyPageSEO('notFound', null);
      return;
    }

    if (selectedArtist) {
      applyPageSEO('artist', selectedArtist, artists);
      return;
    }

    const pathname = typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/, '') || '/' : '/';
    if (pathname.startsWith('/artists/')) {
      const slug = pathname.replace('/artists/', '').trim().toLowerCase();
      const matched =
        artists.find(
          (a) =>
            getArtistSlug(a) === slug ||
            (a.id && a.id.toLowerCase() === `artist-${slug}`) ||
            (a.id && a.id.toLowerCase() === slug)
        ) || getCachedArtistBySlug(slug);

      if (matched || isOfficialSlug(slug)) {
        applyPageSEO('artist', matched || slug, artists);
        return;
      }
    }

    const view = activeMobileView !== 'home' ? activeMobileView : (canonicalView || 'home');
    applyPageSEO(view, null, artists);
  }, [selectedArtist, activeMobileView, canonicalView, isNotFound, artists]);

  // Real-time Firestore Subscriptions
  useEffect(() => {
    const unsubArtists = subscribeArtists((updatedArtists) => {
      // Guarantee the 4 official actors are never emptied if Firestore returns empty or errors
      if (!Array.isArray(updatedArtists) || updatedArtists.length === 0) {
        setArtists([...STATIC_OFFICIAL_ARTISTS]);
        return;
      }
      setArtists(updatedArtists);

      // Keep selectedArtist synchronized with fresh Firestore data (block private actors)
      setSelectedArtist((prev) => {
        if (!prev) {
          const currentRoute = resolveInitialRoute();
          if (currentRoute.slug) {
            const canonicalId = mapSlugToArtistId(currentRoute.slug);
            const found = updatedArtists.find(
              (a) =>
                a.id === canonicalId ||
                getArtistSlug(a) === currentRoute.slug ||
                (a.id && a.id.replace(/^artist-/, '').toLowerCase() === currentRoute.slug) ||
                (a.nameKo && a.nameKo.toLowerCase() === currentRoute.slug) ||
                (a.nameKo && currentRoute.slug!.includes(a.nameKo))
            );
            if (found) {
              if (found.isActive === false) {
                setIsNotFound(true);
                return null;
              }
              setIsNotFound(false);
              return found;
            }
          }
          return null;
        }
        const updated = updatedArtists.find(
          (a) => a.id === prev.id || (prev.nameKo && a.nameKo === prev.nameKo)
        );
        if (updated && updated.isActive === false) {
          setIsNotFound(true);
          return null;
        }
        return updated || prev;
      });
    });
    const unsubNews = subscribeNews((updatedNews) => {
      setNewsList(updatedNews);
    });
    const unsubCompany = subscribeCompanyInfo((updatedCompany) => {
      setCompanyInfo(updatedCompany);
    });

    return () => {
      unsubArtists();
      unsubNews();
      unsubCompany();
    };
  }, []);

  // Admin Authentication State (Passcode session based with safe browser storage access)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem('tk_admin_auth') === 'true';
    } catch {
      return false;
    }
  });
  const [adminIdentifier, setAdminIdentifier] = useState<string>(() => {
    try {
      return (typeof window !== 'undefined' && sessionStorage.getItem('tk_admin_email')) || 'Master Administrator';
    } catch {
      return 'Master Administrator';
    }
  });
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Body scroll lock management when modals are open
  useEffect(() => {
    const isAnyModalOpen = Boolean(selectedArtist || printArtist || isAdminOpen || isAdminAuthModalOpen);
    if (isAnyModalOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.dataset.savedScrollY = String(scrollY);
    } else {
      const savedY = parseInt(document.body.dataset.savedScrollY || '0', 10);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      if (document.body.dataset.savedScrollY !== undefined) {
        delete document.body.dataset.savedScrollY;
        window.scrollTo({ top: savedY, behavior: 'instant' });
      }
    }
    return () => {
      const savedY = parseInt(document.body.dataset.savedScrollY || '0', 10);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      if (document.body.dataset.savedScrollY !== undefined) {
        delete document.body.dataset.savedScrollY;
        window.scrollTo({ top: savedY, behavior: 'instant' });
      }
    };
  }, [selectedArtist, printArtist, isAdminOpen, isAdminAuthModalOpen]);

  // Browser History & Mobile Back Gesture (popstate) Handler
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname.replace(/\/$/, '') || '/';
      const hash = window.location.hash;

      // 1. If back/forward navigates to an artist profile: /artists/:slug
      if (pathname.startsWith('/artists/')) {
        const slug = pathname.replace('/artists/', '').trim().toLowerCase();
        if (isOfficialSlug(slug)) {
          setIsNotFound(false);
          const canonicalId = mapSlugToArtistId(slug);
          const found = artists.find(
            a => a.id === canonicalId || getArtistSlug(a) === slug || (a.nameKo && slug.includes(a.nameKo))
          );
          if (found) {
            if (found.isActive === false) {
              setSelectedArtist(null);
              setIsNotFound(true);
              return;
            }
            setSelectedArtist(found);
            return;
          }
          const staticMatch = STATIC_OFFICIAL_ARTISTS.find(
            a => getArtistSlug(a) === slug || a.id === canonicalId
          );
          if (staticMatch) {
            setSelectedArtist(staticMatch);
            return;
          }
          const cached = getCachedArtistBySlug(slug);
          if (cached && cached.isActive !== false) {
            setSelectedArtist(cached);
            return;
          }
          const official = OFFICIAL_ACTORS[slug];
          if (official) {
            setSelectedArtist({
              id: canonicalId || `artist-${slug}`,
              nameKo: official.nameKo,
              nameEn: official.nameEn,
              profileImageUrl: official.image,
              image: official.image,
              gender: official.gender,
              bio: official.description,
              filmography: [],
              galleryImages: [],
              isActive: true,
            });
            return;
          }
        } else {
          const found = artists.find(
            a => a.id === slug || a.id === `artist-${slug}` || getArtistSlug(a) === slug || (a.nameKo && a.nameKo.toLowerCase() === slug)
          ) || getCachedArtistBySlug(slug);
          if (found && found.isActive !== false) {
            setIsNotFound(false);
            setSelectedArtist(found);
            return;
          }
          setSelectedArtist(null);
          setIsNotFound(true);
          return;
        }
      }

      setIsNotFound(false);

      // 2. If an artist or print modal was open, close them
      if (selectedArtist) {
        setSelectedArtist(null);
      }
      if (printArtist) {
        setPrintArtist(null);
      }
      if (isAdminAuthModalOpen) {
        setIsAdminAuthModalOpen(false);
      }

      // 3. Handle mobile dedicated views and desktop sections
      const isCurrentMobile = window.innerWidth < 768;
      if (pathname === '/about' || hash === '#about') {
        setCanonicalView('about');
        if (isCurrentMobile) setActiveMobileView('about');
        else setActiveSection('about');
      } else if (pathname === '/audition' || hash === '#audition') {
        setCanonicalView('audition');
        if (isCurrentMobile) setActiveMobileView('audition');
        else setActiveSection('audition');
      } else if (pathname === '/contact' || hash === '#contact') {
        setCanonicalView('contact');
        if (isCurrentMobile) setActiveMobileView('contact');
        else setActiveSection('contact');
      } else if (pathname === '/terms' || hash === '#terms') {
        setCanonicalView('terms');
        if (isCurrentMobile) setActiveMobileView('terms');
        else setActiveSection('terms');
      } else if (pathname === '/privacy' || hash === '#privacy') {
        setCanonicalView('privacy');
        if (isCurrentMobile) setActiveMobileView('privacy');
        else setActiveSection('privacy');
      } else if (pathname === '/management' || hash === '#management') {
        setCanonicalView('management');
        if (isCurrentMobile) setActiveMobileView('management');
        else setActiveSection('management');
      } else if (pathname === '/actor-agency' || hash === '#actor-agency') {
        setCanonicalView('actor-agency');
        if (isCurrentMobile) setActiveMobileView('actor-agency');
        else setActiveSection('actor-agency');
      } else if (pathname === '/actor-management-company' || hash === '#actor-management-company') {
        setCanonicalView('actor-management-company');
        if (isCurrentMobile) setActiveMobileView('actor-management-company');
        else setActiveSection('actor-management-company');
      } else if (pathname === '/artists' || hash === '#artists') {
        setCanonicalView('artists');
        setActiveMobileView('home');
        setActiveSection('artists');
      } else if (pathname === '/news' || hash === '#news') {
        setCanonicalView('news');
        setActiveMobileView('home');
        setActiveSection('news');
      } else {
        setCanonicalView('home');
        setActiveMobileView('home');
        setActiveSection('hero');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [artists, selectedArtist, printArtist, isAdminAuthModalOpen]);

  // Track active section on scroll
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (
            activeSection === 'terms' ||
            activeSection === 'privacy' ||
            activeSection === 'management' ||
            activeSection === 'actor-agency' ||
            activeSection === 'actor-management-company'
          ) {
            ticking = false;
            return;
          }

          const sections = ['hero', 'about', 'artists', 'news', 'audition', 'contact'];
          const scrollPos = window.scrollY + 200;

          for (const sec of sections) {
            const el = document.getElementById(sec);
            if (el) {
              const top = el.offsetTop;
              const height = el.offsetHeight;
              if (scrollPos >= top && scrollPos < top + height) {
                setActiveSection(prev => (prev !== sec ? sec : prev));
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  const handleSelectArtist = (artist: Artist) => {
    setSelectedArtist(artist);
    const slug = getArtistSlug(artist);
    try {
      window.history.pushState({ modal: 'artist', slug, id: artist.id }, '', `/artists/${slug}`);
    } catch {}
  };

  const handleCloseArtistModal = () => {
    setSelectedArtist(null);
    setIsNotFound(false);
    try {
      if (window.location.pathname.startsWith('/artists/')) {
        window.history.pushState(null, '', '/artists');
        setCanonicalView('artists');
        setActiveSection('artists');
      } else if (window.location.hash.startsWith('#artist/')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {}
  };

  const handleOpenPrintSheet = (artist: Artist) => {
    setSelectedArtist(null);
    setPrintArtist(artist);
    try {
      window.history.pushState({ modal: 'print', id: artist.id }, '', `#print/${artist.id}`);
    } catch {}
  };

  const handleClosePrintSheet = () => {
    setPrintArtist(null);
    try {
      if (window.location.hash.startsWith('#print/')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {}
  };

  const handleNavigate = (sectionId: string) => {
    setSelectedArtist(null);
    setPrintArtist(null);
    setIsNotFound(false);
    setCanonicalView(sectionId === 'hero' ? 'home' : sectionId);

    const isCurrentMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : isMobile;

    let targetPath = '/';
    if (sectionId === 'artists') targetPath = '/artists';
    else if (sectionId === 'audition') targetPath = '/audition';
    else if (sectionId === 'news') targetPath = '/news';
    else if (sectionId === 'contact') targetPath = '/contact';
    else if (sectionId === 'about') targetPath = '/about';
    else if (sectionId === 'terms') targetPath = '/terms';
    else if (sectionId === 'privacy') targetPath = '/privacy';
    else if (sectionId === 'management') targetPath = '/management';
    else if (sectionId === 'actor-agency') targetPath = '/actor-agency';
    else if (sectionId === 'actor-management-company') targetPath = '/actor-management-company';

    // On Mobile: ABOUT, AUDITION, CONTACT, TERMS, PRIVACY, and SEO GUIDE pages open as dedicated views
    if (
      isCurrentMobile &&
      (sectionId === 'about' ||
        sectionId === 'audition' ||
        sectionId === 'contact' ||
        sectionId === 'terms' ||
        sectionId === 'privacy' ||
        sectionId === 'management' ||
        sectionId === 'actor-agency' ||
        sectionId === 'actor-management-company')
    ) {
      setSavedScrollPos(window.scrollY);
      setActiveMobileView(sectionId as ActiveMobileView);
      try {
        window.history.pushState({ mobileView: sectionId }, '', targetPath);
      } catch {}
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    // If currently in a mobile sub-view and navigating to home/artists/news/terms/privacy
    if (activeMobileView !== 'home') {
      setActiveMobileView('home');
    }

    setActiveSection(sectionId);
    try {
      window.history.pushState({ section: sectionId }, '', targetPath);
    } catch {}

    if (
      sectionId === 'terms' ||
      sectionId === 'privacy' ||
      sectionId === 'management' ||
      sectionId === 'actor-agency' ||
      sectionId === 'actor-management-company'
    ) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 40);
  };

  const handleCloseMobileView = () => {
    setActiveMobileView('home');
    setCanonicalView('home');
    try {
      window.history.pushState(null, '', '/');
    } catch {}
    // Smoothly restore previous scroll position
    setTimeout(() => {
      window.scrollTo({ top: savedScrollPos || 0, behavior: 'smooth' });
    }, 30);
  };

  const handleNavigateHome = () => {
    setSelectedArtist(null);
    setPrintArtist(null);
    setIsNotFound(false);
    setIsAdminOpen(false);
    setIsAdminAuthModalOpen(false);
    setActiveMobileView('home');
    setCanonicalView('home');
    setActiveSection('hero');
    try {
      window.history.pushState(null, '', '/');
    } catch {}
    const heroElement = document.getElementById('hero');
    if (heroElement) {
      heroElement.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCastingInquiry = (artist: Artist) => {
    setPreselectedActorForContact(artist);
    handleNavigate('contact');
  };

  // Admin access entry point: gate with authentication
  const handleOpenAdmin = () => {
    if (isAdminAuthenticated) {
      setIsAdminOpen(true);
    } else {
      setIsAdminAuthModalOpen(true);
    }
  };

  const handleAuthSuccess = (_authType: 'google' | 'passcode', userIdentifier?: string) => {
    setIsAdminAuthenticated(true);
    if (userIdentifier) {
      setAdminIdentifier(userIdentifier);
    }
    setIsAdminAuthModalOpen(false);
    setIsAdminOpen(true);
  };

  const handleLogoutAdmin = () => {
    try {
      sessionStorage.removeItem('tk_admin_auth');
      sessionStorage.removeItem('tk_admin_type');
      sessionStorage.removeItem('tk_admin_email');
    } catch {}
    setIsAdminAuthenticated(false);
    setAdminIdentifier('');
    setIsAdminOpen(false);
  };

  const handleRefreshData = () => {
    // Keep data aligned with static single source of truth
    setArtists([...ARTISTS]);
    setNewsList([...NEWS_ARTICLES]);
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#0B0C10] text-[#E5E7EB] flex flex-col selection:bg-[#182A47] selection:text-white relative">
      {/* Sleek Fixed Header (Desktop always, Mobile only on home view) */}
      <div className={activeMobileView !== 'home' ? 'hidden md:block' : 'block'}>
        <Header
          activeSection={activeMobileView !== 'home' ? activeMobileView : activeSection}
          onNavigate={handleNavigate}
          onOpenAdmin={handleOpenAdmin}
          isAdmin={isAdminAuthenticated}
        />
      </div>

      {/* Main Flow (Desktop always, Mobile only when in home view) */}
      {activeMobileView === 'home' && (
        <main className="flex-grow block">
          {activeSection === 'terms' ? (
            <TermsView
              companyInfo={companyInfo}
              onNavigateHome={() => handleNavigate('hero')}
            />
          ) : activeSection === 'privacy' ? (
            <PrivacyView
              companyInfo={companyInfo}
              onNavigateHome={() => handleNavigate('hero')}
            />
          ) : activeSection === 'management' || activeSection === 'actor-agency' || activeSection === 'actor-management-company' ? (
            <SeoGuideView
              pageType={activeSection as SeoGuidePageType}
              artists={artists}
              companyInfo={companyInfo}
              onNavigate={handleNavigate}
              onSelectArtist={handleSelectArtist}
            />
          ) : (
            <>
              {/* 1. Hero */}
              <Hero
                artists={artists}
                onExploreArtists={() => handleNavigate('artists')}
                onApplyAudition={() => handleNavigate('audition')}
                isStandalone={canonicalView === 'home' && !selectedArtist && !isNotFound}
              />

              {/* Mobile Navigation Strip (Visible on mobile only, in exact order: ABOUT → ARTISTS → NEWS → AUDITION → CONTACT) */}
              <div className="md:hidden sticky top-[57px] z-30 bg-[#0B0C10]/95 backdrop-blur-md border-y border-white/10 px-1.5 py-2 shadow-lg shadow-black/40">
                <div className="flex items-center justify-between gap-1 max-w-md mx-auto">
                  <button
                    id="mobile-nav-about"
                    onClick={() => handleNavigate('about')}
                    className="flex-1 min-w-0 py-1.5 px-0.5 text-center text-[11px] sm:text-xs font-mono font-semibold tracking-tight sm:tracking-wider text-gray-300 hover:text-white active:bg-white/10 transition-all cursor-pointer rounded min-h-[40px] flex items-center justify-center whitespace-nowrap"
                  >
                    ABOUT
                  </button>
                  <button
                    id="mobile-nav-artists"
                    onClick={() => handleNavigate('artists')}
                    className={`flex-1 min-w-0 py-1.5 px-0.5 text-center text-[11px] sm:text-xs font-mono font-semibold tracking-tight sm:tracking-wider transition-all cursor-pointer rounded min-h-[40px] flex items-center justify-center whitespace-nowrap ${
                      activeSection === 'artists'
                        ? 'text-sky-400 bg-sky-950/50 border border-sky-800/60 font-bold'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    ARTISTS
                  </button>
                  <button
                    id="mobile-nav-news"
                    onClick={() => handleNavigate('news')}
                    className={`flex-1 min-w-0 py-1.5 px-0.5 text-center text-[11px] sm:text-xs font-mono font-semibold tracking-tight sm:tracking-wider transition-all cursor-pointer rounded min-h-[40px] flex items-center justify-center whitespace-nowrap ${
                      activeSection === 'news'
                        ? 'text-sky-400 bg-sky-950/50 border border-sky-800/60 font-bold'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    NEWS
                  </button>
                  <button
                    id="mobile-nav-audition"
                    onClick={() => handleNavigate('audition')}
                    className="flex-1 min-w-0 py-1.5 px-0.5 text-center text-[11px] sm:text-xs font-mono font-semibold tracking-tight sm:tracking-wider text-gray-300 hover:text-white active:bg-white/10 transition-all cursor-pointer rounded min-h-[40px] flex items-center justify-center whitespace-nowrap"
                  >
                    AUDITION
                  </button>
                  <button
                    id="mobile-nav-contact"
                    onClick={() => handleNavigate('contact')}
                    className="flex-1 min-w-0 py-1.5 px-0.5 text-center text-[11px] sm:text-xs font-mono font-semibold tracking-tight sm:tracking-wider text-gray-300 hover:text-white active:bg-white/10 transition-all cursor-pointer rounded min-h-[40px] flex items-center justify-center whitespace-nowrap"
                  >
                    CONTACT
                  </button>
                </div>
              </div>

              {/* 2. About TK (Desktop only in flow; on mobile, accessed via ABOUT click) */}
              <div className="hidden md:block">
                <AboutSection
                  artistCount={artists.filter(a => a.isActive).length}
                  id="about"
                  isStandalone={canonicalView === 'about' && !selectedArtist && !isNotFound}
                  onNavigate={handleNavigate}
                />
              </div>

              {/* 3. Artists (Core - shown directly on both mobile and desktop) */}
              <ArtistsSection
                artists={artists}
                onSelectArtist={handleSelectArtist}
                isStandalone={canonicalView === 'artists' && !selectedArtist && !isNotFound}
              />

              {/* 4. News (Core - shown directly on both mobile and desktop) */}
              <NewsSection
                newsList={newsList}
                isStandalone={canonicalView === 'news' && !selectedArtist && !isNotFound}
                onNavigate={handleNavigate}
                onSelectArtistSlug={(slug) => {
                  const found = artists.find(a => getArtistSlug(a) === slug);
                  if (found) handleSelectArtist(found);
                }}
              />

              {/* 5. Audition (Desktop only in flow; on mobile, accessed via AUDITION click) */}
              <div className="hidden md:block">
                <AuditionSection
                  id="audition"
                  isStandalone={canonicalView === 'audition' && !selectedArtist && !isNotFound}
                  onNavigate={handleNavigate}
                />
              </div>

              {/* 6. Contact (Desktop only in flow; on mobile, accessed via CONTACT click) */}
              <div className="hidden md:block">
                <ContactSection
                  artists={artists.filter(a => a.isActive)}
                  companyInfo={companyInfo}
                  preselectedActor={preselectedActorForContact}
                  onClearPreselectedActor={() => setPreselectedActorForContact(null)}
                  id="contact"
                  isStandalone={canonicalView === 'contact' && !selectedArtist && !isNotFound}
                />
              </div>
            </>
          )}
        </main>
      )}

      {/* Mobile Dedicated View (ABOUT / AUDITION / CONTACT / TERMS / PRIVACY) */}
      {activeMobileView !== 'home' && (
        <div className="md:hidden min-h-screen min-h-[100dvh] bg-[#0B0C10] text-[#E5E7EB] flex flex-col z-50">
          {/* Top Sticky Header with ← BACK and CLOSE × */}
          <div className="sticky top-0 z-50 bg-[#0B0C10]/95 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between shadow-lg shadow-black/40 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
            <button
              id="btn-mobile-view-back"
              onClick={handleCloseMobileView}
              className="inline-flex items-center space-x-1.5 text-sky-400 hover:text-sky-300 active:scale-95 transition-all text-xs font-mono font-bold tracking-wider py-1.5 px-3 rounded bg-sky-950/40 border border-sky-800/60 cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← BACK</span>
            </button>

            <span className="text-xs font-mono tracking-widest text-white uppercase font-bold">
              {activeMobileView === 'about' && 'ABOUT TK'}
              {activeMobileView === 'audition' && 'AUDITION'}
              {activeMobileView === 'contact' && 'CONTACT'}
              {activeMobileView === 'terms' && 'TERMS OF SERVICE'}
              {activeMobileView === 'privacy' && 'PRIVACY POLICY'}
              {activeMobileView === 'management' && 'MANAGEMENT'}
              {activeMobileView === 'actor-agency' && 'ACTOR AGENCY'}
              {activeMobileView === 'actor-management-company' && 'ACTOR COMPANY'}
            </span>

            <button
              id="btn-mobile-view-close"
              onClick={handleCloseMobileView}
              className="p-2 text-gray-400 hover:text-white active:scale-95 transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dedicated View Content */}
          <div className="flex-grow">
            {activeMobileView === 'about' && (
              <AboutSection
                artistCount={artists.filter(a => a.isActive).length}
                id="about-mobile"
                isMobileView={true}
                onNavigate={handleNavigate}
              />
            )}
            {activeMobileView === 'audition' && (
              <AuditionSection
                id="audition-mobile"
                isMobileView={true}
                onNavigate={handleNavigate}
              />
            )}
            {activeMobileView === 'contact' && (
              <ContactSection
                artists={artists.filter(a => a.isActive)}
                companyInfo={companyInfo}
                preselectedActor={preselectedActorForContact}
                onClearPreselectedActor={() => setPreselectedActorForContact(null)}
                id="contact-mobile"
                isMobileView={true}
              />
            )}
            {activeMobileView === 'terms' && (
              <TermsView
                companyInfo={companyInfo}
                onNavigateHome={handleCloseMobileView}
              />
            )}
            {activeMobileView === 'privacy' && (
              <PrivacyView
                companyInfo={companyInfo}
                onNavigateHome={handleCloseMobileView}
              />
            )}
            {(activeMobileView === 'management' ||
              activeMobileView === 'actor-agency' ||
              activeMobileView === 'actor-management-company') && (
              <SeoGuideView
                pageType={activeMobileView as SeoGuidePageType}
                artists={artists}
                companyInfo={companyInfo}
                onNavigate={handleNavigate}
                onSelectArtist={handleSelectArtist}
              />
            )}
          </div>

          {/* Bottom Back Button */}
          <div className="py-10 px-4 text-center border-t border-white/10 bg-[#07080B] pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
            <button
              id="btn-mobile-view-bottom-back"
              onClick={handleCloseMobileView}
              className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 bg-white text-black hover:bg-slate-200 text-xs font-bold tracking-widest uppercase transition-all shadow-lg min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← 메인 화면으로 돌아가기</span>
            </button>
            <p className="text-[11px] text-gray-400 mt-3 font-mono">
              TK MANAGEMENT · 배우 목록 및 최신 소식 확인
            </p>
          </div>
        </div>
      )}

      {/* Footer (Desktop always, Mobile only on home view) */}
      <div className={activeMobileView !== 'home' ? 'hidden md:block' : 'block'}>
        <Footer
          companyInfo={companyInfo}
          onNavigate={handleNavigate}
          onOpenAdmin={handleOpenAdmin}
        />
      </div>

      {/* Admin Authentication Modal Gate */}
      <AdminAuthModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => setIsAdminAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Artist Dossier Modal */}
      {selectedArtist && (
        <ArtistModal
          artist={selectedArtist}
          onClose={handleCloseArtistModal}
          onGoHome={handleNavigateHome}
          onCastingInquiry={handleCastingInquiry}
          onOpenPrintSheet={handleOpenPrintSheet}
          onNavigate={handleNavigate}
        />
      )}

      {/* Printable Bio-Sheet Modal */}
      {printArtist && (
        <ProfilePrintSheet
          artist={printArtist}
          companyInfo={companyInfo}
          onClose={handleClosePrintSheet}
          onGoHome={handleNavigateHome}
        />
      )}

      {/* 404 Not Found Screen for invalid actor slugs */}
      {isNotFound && (
        <div className="fixed inset-0 z-50 bg-[#0B0C10] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full border border-white/15 bg-[#111319] p-8 shadow-2xl">
            <span className="text-xs font-mono text-sky-400 tracking-widest uppercase block mb-2">
              404 ERROR · PAGE NOT FOUND
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-white mb-3">
              페이지를 찾을 수 없습니다
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-6 font-sans">
              요청하신 배우 정보 또는 페이지가 존재하지 않거나 변경되었습니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  setIsNotFound(false);
                  handleNavigate('artists');
                }}
                className="px-5 py-3 bg-white text-black font-semibold text-xs tracking-wider uppercase hover:bg-slate-200 transition-colors cursor-pointer"
              >
                소속 배우 목록 보기
              </button>
              <button
                type="button"
                onClick={handleNavigateHome}
                className="px-5 py-3 bg-white/10 text-white font-semibold text-xs tracking-wider uppercase hover:bg-white/20 transition-colors cursor-pointer border border-white/10"
              >
                홈으로 이동
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Dashboard */}
      {isAdminOpen && (
        <AdminDashboard
          artists={artists}
          newsList={newsList}
          companyInfo={companyInfo}
          onUpdateCompanyInfo={setCompanyInfo}
          adminIdentifier={adminIdentifier}
          onClose={() => setIsAdminOpen(false)}
          onLogout={handleLogoutAdmin}
          onUpdateArtists={(updated) => setArtists(updated)}
          onUpdateNews={(updated) => setNewsList(updated)}
          onRefreshData={handleRefreshData}
        />
      )}
    </div>
  );
}

