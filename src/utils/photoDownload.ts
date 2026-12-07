import { ref, getBlob } from 'firebase/storage';
import { Artist } from '../types';
import { getArtistSlug } from '../lib/seo';
import { storage } from '../lib/firebase';
import {
  isValidArtistImageUrl,
  resolveArtistRepresentativeImage,
} from './artistImageResolver';

export interface DownloadableActorPhoto {
  id: string;
  url: string;
  isProfile: boolean;
  label: string;
  singleFilename: string;
}

const RESTRICTED_PATH_PATTERNS = [
  '/auditions/',
  '%2fauditions%2f',
  '/inquiries/',
  '%2finquiries%2f',
  '/admin/',
  '%2fadmin%2f',
  '/settings/',
  '%2fsettings%2f',
];

/**
 * Derives a safe filename base from the actor's English name (or sanitized Korean name if English is absent).
 */
export function buildDownloadActorSlug(artist: Artist): string {
  const nameEn = (artist.nameEn || '').trim();
  const officialOrSlug = getArtistSlug(artist);

  // Use canonical/English slug when it comes from a real English name or official actor mapping
  if (
    officialOrSlug === 'choi-eunseo' ||
    officialOrSlug === 'lee-eunsoo' ||
    officialOrSlug === 'park-minwook' ||
    officialOrSlug === 'park-hyunjin'
  ) {
    return officialOrSlug;
  }

  if (nameEn) {
    const enSlug = nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (enSlug) return enSlug;
  }

  if (artist.nameKo && artist.nameKo.trim()) {
    const koSafe = artist.nameKo
      .trim()
      .replace(/[\\/:*?"<>|]/g, '')
      .replace(/\s+/g, '-');
    if (koSafe) return koSafe;
  }

  return officialOrSlug || 'tk-artist';
}

/**
 * Ensures a filename is unique within the provided Set by appending -02, -03, etc. before .jpg.
 */
function ensureUniqueFilename(candidate: string, usedNames: Set<string>): string {
  const lowerCandidate = candidate.toLowerCase();
  if (!usedNames.has(lowerCandidate)) {
    usedNames.add(lowerCandidate);
    return candidate;
  }

  const dotIdx = candidate.lastIndexOf('.');
  const base = dotIdx > 0 ? candidate.slice(0, dotIdx) : candidate;
  const ext = dotIdx > 0 ? candidate.slice(dotIdx) : '';

  let counter = 2;
  while (true) {
    const numbered = `${base}-${String(counter).padStart(2, '0')}${ext}`;
    if (!usedNames.has(numbered.toLowerCase())) {
      usedNames.add(numbered.toLowerCase());
      return numbered;
    }
    counter += 1;
  }
}

/**
 * Builds the individual JPG download filename (e.g. choi-eunseo-profile.jpg, choi-eunseo-photo-01.jpg).
 */
export function buildSingleJpgFilename(
  artist: Artist,
  isProfile: boolean,
  galleryIndex: number,
  usedNames: Set<string>
): string {
  const slug = buildDownloadActorSlug(artist);
  const raw = isProfile
    ? `${slug}-profile.jpg`
    : `${slug}-photo-${String(galleryIndex + 1).padStart(2, '0')}.jpg`;
  return ensureUniqueFilename(raw, usedNames);
}

/**
 * Collects all currently active, downloadable photos for an actor in exact display/admin order.
 */
export function collectDownloadableArtistPhotos(
  artist: Artist | null | undefined,
  staticOfficialFallback?: string | null
): DownloadableActorPhoto[] {
  if (!artist || artist.isActive === false) return [];

  const result: DownloadableActorPhoto[] = [];
  const usedSingleNames = new Set<string>();

  const representativeUrl =
    resolveArtistRepresentativeImage(artist) ||
    (staticOfficialFallback && isValidArtistImageUrl(staticOfficialFallback)
      ? staticOfficialFallback
      : null);

  if (representativeUrl && isValidArtistImageUrl(representativeUrl)) {
    result.push({
      id: 'main-profile',
      url: representativeUrl,
      isProfile: true,
      label: 'PROFILE',
      singleFilename: buildSingleJpgFilename(artist, true, 0, usedSingleNames),
    });
  }

  if (Array.isArray(artist.galleryImages)) {
    const sortedGallery = [...artist.galleryImages].sort((a, b) => {
      const orderA = typeof a?.order === 'number' ? a.order : 0;
      const orderB = typeof b?.order === 'number' ? b.order : 0;
      return orderA - orderB;
    });

    let galleryCount = 0;
    for (let i = 0; i < sortedGallery.length; i++) {
      const item = sortedGallery[i];
      if (!item || !item.url || !isValidArtistImageUrl(item.url)) continue;
      result.push({
        id: item.id || `gallery-${i}`,
        url: item.url.trim(),
        isProfile: false,
        label: `PHOTO ${String(galleryCount + 1).padStart(2, '0')}`,
        singleFilename: buildSingleJpgFilename(artist, false, galleryCount, usedSingleNames),
      });
      galleryCount += 1;
    }
  }

  return result;
}

/**
 * Security & permission check:
 * - Only public (isActive !== false) actors may be downloaded.
 * - Rejects restricted/non-artist storage paths (auditions, inquiries, admin, settings).
 * - Ensures the URL actually belongs to the actor's current active photo set (prevents stale/deleted URLs).
 */
function validatePublicActorPhotoAccess(artist: Artist, photoUrl: string): void {
  if (!artist || artist.isActive === false) {
    throw new Error('비공개 상태의 배우 프로필 사진은 다운로드할 수 없습니다.');
  }

  if (!photoUrl || !isValidArtistImageUrl(photoUrl)) {
    throw new Error('유효한 사진 경로가 존재하지 않습니다.');
  }

  const lowerUrl = photoUrl.toLowerCase();
  if (RESTRICTED_PATH_PATTERNS.some((pattern) => lowerUrl.includes(pattern))) {
    throw new Error('접근 권한이 없는 경로의 파일입니다.');
  }

  const allowedUrls = new Set<string>();
  const rep = resolveArtistRepresentativeImage(artist);
  if (rep) allowedUrls.add(rep.trim());
  if (artist.profileImageUrl) allowedUrls.add(artist.profileImageUrl.trim());
  if (artist.image) allowedUrls.add(artist.image.trim());
  if (artist.profileImage) allowedUrls.add(artist.profileImage.trim());
  if (Array.isArray(artist.galleryImages)) {
    for (const g of artist.galleryImages) {
      if (g?.url) allowedUrls.add(g.url.trim());
    }
  }

  if (!allowedUrls.has(photoUrl.trim())) {
    throw new Error('삭제되었거나 변경된 사진입니다. 페이지를 새로고침한 뒤 다시 시도해주세요.');
  }
}

function decodeDataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  if (parts.length < 2) {
    throw new Error('이미지 데이터 형식이 올바르지 않습니다.');
  }
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(parts[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function isFirebaseStorageUrl(url: string): boolean {
  return (
    url.includes('firebasestorage.googleapis.com') ||
    url.includes('firebasestorage.app') ||
    url.startsWith('gs://')
  );
}

function mapFetchOrStorageError(err: any, status?: number): Error {
  const code = err?.code || '';
  if (status === 404 || code === 'storage/object-not-found') {
    return new Error('이미지가 존재하지 않거나 이미 삭제되었습니다.');
  }
  if (status === 401 || status === 403 || code === 'storage/unauthorized') {
    return new Error('Firebase Storage 접근 권한이 없어 이미지를 가져올 수 없습니다.');
  }
  if (code === 'storage/retry-limit-exceeded') {
    return new Error('네트워크 지연으로 이미지 다운로드 시간이 초과되었습니다. 다시 시도해주세요.');
  }
  if (err instanceof TypeError) {
    return new Error('네트워크 또는 서버 연결 오류로 원본 이미지를 가져오지 못했습니다.');
  }
  if (err instanceof Error && err.message) {
    return err;
  }
  return new Error('이미지 다운로드 중 오류가 발생했습니다.');
}

/**
 * Fetches the actual original image bytes from Firebase Storage, static public path, or data URL.
 */
async function fetchOriginalImageBlob(url: string): Promise<Blob> {
  if (url.startsWith('data:image/')) {
    const blob = decodeDataUrlToBlob(url);
    if (blob.size === 0) {
      throw new Error('이미지 데이터가 비어 있습니다.');
    }
    return blob;
  }

  const isSameOrigin =
    url.startsWith('/') ||
    (typeof window !== 'undefined' && url.startsWith(window.location.origin));

  try {
    const response = await fetch(url, {
      mode: isSameOrigin ? 'same-origin' : 'cors',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw mapFetchOrStorageError(null, response.status);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new Error('다운로드된 이미지 파일이 비어 있습니다.');
    }
    return blob;
  } catch (fetchErr: any) {
    // Fallback to Firebase Storage SDK getBlob for Firebase Storage URLs
    if (isFirebaseStorageUrl(url)) {
      try {
        const storageRef = ref(storage, url);
        const blob = await getBlob(storageRef);
        if (!blob || blob.size === 0) {
          throw new Error('스토리지 이미지 데이터가 비어 있습니다.');
        }
        return blob;
      } catch (storageErr: any) {
        throw mapFetchOrStorageError(storageErr);
      }
    }
    throw mapFetchOrStorageError(fetchErr);
  }
}

/**
 * Inspects image magic bytes to verify true JPEG without relying only on extension or headers.
 */
async function isTrueJpegBlob(blob: Blob): Promise<boolean> {
  try {
    const headerBuf = await blob.slice(0, 4).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  } catch {
    return false;
  }
}

/**
 * Converts non-JPEG image blobs (PNG, WebP, etc.) to JPG at full original natural resolution
 * without cropping, resizing, watermarking, or adding any text.
 * True JPEGs are returned untouched with zero re-compression.
 */
async function ensureJpgBlobWithoutDegradation(rawBlob: Blob): Promise<Blob> {
  const trueJpeg = await isTrueJpegBlob(rawBlob);
  if (trueJpeg) {
    return rawBlob.type === 'image/jpeg'
      ? rawBlob
      : new Blob([rawBlob], { type: 'image/jpeg' });
  }

  const objectUrl = URL.createObjectURL(rawBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error('이미지 파일을 디코딩할 수 없어 JPG 변환에 실패했습니다.'));
      image.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error('이미지 해상도 정보를 읽을 수 없습니다.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('브라우저 이미지 변환 컨텍스트를 생성할 수 없습니다.');
    }

    // Preserve aspect ratio & dimensions cleanly; white background for transparent PNG/WebP
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const jpgBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.96);
    });

    if (!jpgBlob || jpgBlob.size === 0) {
      throw new Error('이미지를 JPG 형식으로 변환하는 데 실패했습니다.');
    }

    return jpgBlob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Triggers a cross-browser / mobile Safari-safe file download for a Blob.
 * Keeps the object URL alive for 60 seconds so iOS/iPadOS/macOS Safari completes saving reliably.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('브라우저 다운로드 환경을 사용할 수 없습니다.');
  }

  const nav = window.navigator as Navigator & {
    msSaveOrOpenBlob?: (blob: Blob, defaultName?: string) => boolean;
  };
  if (typeof nav.msSaveOrOpenBlob === 'function') {
    nav.msSaveOrOpenBlob(blob, filename);
    return;
  }

  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 60_000);
}

/**
 * Downloads a single actor photo as a genuine high-resolution JPG file.
 */
export async function downloadSingleActorPhotoAsJpg(
  artist: Artist,
  photo: DownloadableActorPhoto
): Promise<void> {
  validatePublicActorPhotoAccess(artist, photo.url);

  const rawBlob = await fetchOriginalImageBlob(photo.url);
  const jpgBlob = await ensureJpgBlobWithoutDegradation(rawBlob);

  triggerBlobDownload(jpgBlob, photo.singleFilename);
}
