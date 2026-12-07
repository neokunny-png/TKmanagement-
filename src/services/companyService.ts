import { doc, onSnapshot, setDoc, getDoc, Unsubscribe } from 'firebase/firestore';
import { db, ensureFirebaseAuth } from '../lib/firebase';
import { CompanyInfo } from '../types';

export const DEFAULT_COMPANY_INFO: CompanyInfo = {
  companyName: '㈜TK Company (티케이컴퍼니)',
  brandName: 'TK MANAGEMENT (티케이 매니지먼트)',
  ceo: '조태경',
  privacyOfficer: '개인정보보호 담당 부서',
  businessNumber: '291-88-03353',
  entertainmentRegistration: '제24109-2026-000067호',
  address: '서울특별시 마포구 마포나루길 442 마포인트 3층',
  addressEn: '3F Mapoint, 442 Maponaru-gil, Mapo-gu, Seoul, Korea',
  email: 'taz0206@naver.com',
  description: '새로운 얼굴을 발견하고, 배우의 다음 장면을 만들어가는 프리미엄 액터스 매니지먼트. 우리는 가능성을 발견하고 인재를 개발하며 새로운 기회를 창출합니다.',
  sloganKo: '새로운 얼굴을 발견하고, 배우의 다음 장면을 만들어가는 프리미엄 액터스 매니지먼트.',
  sloganEn: 'YOUR NEXT SCENE. STARTS HERE.',
  copyright: '© TK MANAGEMENT. All rights reserved.',
};

const SETTINGS_COLLECTION = 'settings';
const COMPANY_DOC_ID = 'company';
export const CACHE_KEY_COMPANY = 'tk_cached_company_info_v1';
const LEGACY_PENDING_REGISTRATION = '제2025-서울강남-0418호(등록대기중)';

function pickStringField(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }
  return fallback;
}

function pickOptionalStringField(value: unknown, fallback = ''): string {
  if (typeof value === 'string') {
    return value.trim();
  }
  return fallback;
}

/**
 * Normalizes a raw Firestore/cache payload into a complete CompanyInfo object
 * without clobbering user-edited values (e.g. custom privacyOfficer or copyright).
 */
export function normalizeCompanyInfo(data: Record<string, any> | null | undefined): CompanyInfo {
  if (!data || typeof data !== 'object') {
    return { ...DEFAULT_COMPANY_INFO };
  }

  return {
    companyName: pickStringField(data.companyName, DEFAULT_COMPANY_INFO.companyName),
    brandName: pickStringField(data.brandName, DEFAULT_COMPANY_INFO.brandName),
    ceo: data.ceo !== undefined && data.ceo !== null ? String(data.ceo).trim() : DEFAULT_COMPANY_INFO.ceo,
    privacyOfficer: pickStringField(data.privacyOfficer, DEFAULT_COMPANY_INFO.privacyOfficer),
    businessNumber: pickStringField(data.businessNumber, DEFAULT_COMPANY_INFO.businessNumber),
    entertainmentRegistration: pickStringField(
      data.entertainmentRegistration,
      DEFAULT_COMPANY_INFO.entertainmentRegistration
    ),
    address: pickStringField(data.address, DEFAULT_COMPANY_INFO.address),
    addressEn:
      data.addressEn !== undefined && data.addressEn !== null
        ? pickOptionalStringField(data.addressEn)
        : DEFAULT_COMPANY_INFO.addressEn || '',
    email: pickStringField(data.email, DEFAULT_COMPANY_INFO.email),
    description:
      data.description !== undefined && data.description !== null
        ? String(data.description).trim()
        : DEFAULT_COMPANY_INFO.description,
    sloganKo:
      data.sloganKo !== undefined && data.sloganKo !== null
        ? String(data.sloganKo).trim()
        : DEFAULT_COMPANY_INFO.sloganKo || '',
    sloganEn:
      data.sloganEn !== undefined && data.sloganEn !== null
        ? String(data.sloganEn).trim()
        : DEFAULT_COMPANY_INFO.sloganEn || '',
    copyright:
      data.copyright !== undefined && data.copyright !== null
        ? String(data.copyright).trim()
        : DEFAULT_COMPANY_INFO.copyright || '',
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
  };
}

/**
 * Reads cached company info from localStorage (secondary loading helper only; never overrides Firestore).
 */
export function getCachedCompanyInfo(): CompanyInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY_COMPANY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.companyName) return null;
    const normalized = normalizeCompanyInfo(parsed);
    if (normalized.entertainmentRegistration === LEGACY_PENDING_REGISTRATION) {
      normalized.entertainmentRegistration = DEFAULT_COMPANY_INFO.entertainmentRegistration;
    }
    return normalized;
  } catch {
    return null;
  }
}

/**
 * Persists verified Firestore company info into localStorage cache safely.
 */
export function saveCachedCompanyInfo(info: CompanyInfo): void {
  if (typeof window === 'undefined' || !info || typeof info !== 'object') return;
  try {
    localStorage.setItem(CACHE_KEY_COMPANY, JSON.stringify(info));
  } catch (err) {
    console.warn('[TK] Failed to persist company info cache:', err);
  }
}

/**
 * Maps Firestore / Firebase error codes into actionable Korean admin feedback messages.
 */
export function formatCompanyFirestoreError(error: any): string {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();

  if (code.includes('permission-denied') || message.includes('missing or insufficient permissions')) {
    return 'Firebase 권한 오류: 회사 정보 저장 권한이 없습니다. Firestore 보안 규칙 또는 인증 상태를 확인해주세요.';
  }
  if (code.includes('resource-exhausted') || message.includes('quota')) {
    return 'Firebase 일일 데이터베이스 할당량이 초과되어 저장할 수 없습니다. 할당량 초기화(매일 태평양 표준시 00:00) 후 또는 요금제 확인 후 다시 시도해주세요.';
  }
  if (
    code.includes('unavailable') ||
    code.includes('failed-precondition') ||
    message.includes('offline') ||
    message.includes('network')
  ) {
    return '인터넷 연결 또는 Firebase 서버 연결이 원활하지 않아 저장되지 않았습니다. 네트워크 상태를 확인한 후 다시 시도해주세요.';
  }
  return `회사 정보 저장 중 오류가 발생했습니다: ${error?.message || '잠시 후 다시 시도해주세요.'}`;
}

/**
 * Subscribes to real-time company info updates from Firestore settings/company.
 * - Uses Firestore as the sole authoritative source.
 * - Never overwrites existing/cached company info with DEFAULT_COMPANY_INFO on listener errors.
 */
export function subscribeCompanyInfo(
  onUpdate: (info: CompanyInfo) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const companyDocRef = doc(db, SETTINGS_COLLECTION, COMPANY_DOC_ID);

  return onSnapshot(
    companyDocRef,
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) {
        // Wait for Firestore server confirmation before syncing UI/cache (prevents failed writes from polluting cache)
        return;
      }
      const isFromCache = snapshot.metadata.fromCache;
      if (snapshot.exists()) {
        const normalized = normalizeCompanyInfo(snapshot.data());
        saveCachedCompanyInfo(normalized);
        onUpdate(normalized);
      } else if (!isFromCache) {
        // Document does not exist in Firestore yet: deliver cached or initial defaults without overwriting DB
        const cached = getCachedCompanyInfo();
        onUpdate(cached ?? { ...DEFAULT_COMPANY_INFO });
      }
    },
    (error) => {
      console.warn('[TK] Company info Firestore listener note:', error);
      if (onError) onError(error);
      // Do NOT call onUpdate(DEFAULT_COMPANY_INFO) on error; preserve current state or synced cache.
    }
  );
}

/**
 * Sanitizes and persists company information to Firestore settings/company,
 * confirms DB persistence, updates localStorage cache, and returns the verified CompanyInfo.
 */
export async function saveCompanyInfo(info: Partial<CompanyInfo>): Promise<CompanyInfo> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error(formatCompanyFirestoreError({ code: 'unavailable', message: 'offline' }));
  }

  await ensureFirebaseAuth();

  const companyDocRef = doc(db, SETTINGS_COLLECTION, COMPANY_DOC_ID);
  const now = Date.now();

  const cleanPayload: Record<string, any> = {
    updatedAt: now,
  };

  if (info.companyName !== undefined) cleanPayload.companyName = String(info.companyName).trim();
  if (info.brandName !== undefined) cleanPayload.brandName = String(info.brandName).trim();
  if (info.ceo !== undefined) cleanPayload.ceo = String(info.ceo).trim();
  if (info.privacyOfficer !== undefined) cleanPayload.privacyOfficer = String(info.privacyOfficer).trim();
  if (info.businessNumber !== undefined) cleanPayload.businessNumber = String(info.businessNumber).trim();
  if (info.entertainmentRegistration !== undefined) {
    cleanPayload.entertainmentRegistration = String(info.entertainmentRegistration).trim();
  }
  if (info.address !== undefined) cleanPayload.address = String(info.address).trim();
  if (info.addressEn !== undefined) cleanPayload.addressEn = String(info.addressEn).trim();
  if (info.email !== undefined) cleanPayload.email = String(info.email).trim();
  if (info.description !== undefined) cleanPayload.description = String(info.description).trim();
  if (info.sloganKo !== undefined) cleanPayload.sloganKo = String(info.sloganKo).trim();
  if (info.sloganEn !== undefined) cleanPayload.sloganEn = String(info.sloganEn).trim();
  if (info.copyright !== undefined) cleanPayload.copyright = String(info.copyright).trim();

  const SAVE_TIMEOUT_MS = 10000;
  try {
    await Promise.race([
      setDoc(companyDocRef, cleanPayload, { merge: true }),
      new Promise<never>((_, reject) =>
        setTimeout(() => {
          const timeoutErr: any = new Error('Firestore 응답 시간이 초과되었습니다.');
          timeoutErr.code = 'unavailable';
          reject(timeoutErr);
        }, SAVE_TIMEOUT_MS)
      ),
    ]);
  } catch (error: any) {
    console.error('[TK] Failed to save company info to Firestore:', error);
    throw new Error(formatCompanyFirestoreError(error));
  }

  // Re-fetch from Firestore after confirmed write to verify UI & cache match DB
  let verifiedInfo: CompanyInfo | null = null;
  try {
    const snap = await getDoc(companyDocRef);
    if (snap.exists()) {
      verifiedInfo = normalizeCompanyInfo(snap.data());
    }
  } catch (readErr) {
    console.warn('[TK] Post-save verification read note:', readErr);
  }

  const fallbackBase = getCachedCompanyInfo() ?? DEFAULT_COMPANY_INFO;
  const finalInfo = verifiedInfo ?? normalizeCompanyInfo({ ...fallbackBase, ...cleanPayload, updatedAt: now });
  saveCachedCompanyInfo(finalInfo);
  return finalInfo;
}

/**
 * Fetches company info once from Firestore (falls back to Firestore-synced cache, then defaults).
 */
export async function getCompanyInfoOnce(): Promise<CompanyInfo> {
  try {
    const companyDocRef = doc(db, SETTINGS_COLLECTION, COMPANY_DOC_ID);
    const snapshot = await getDoc(companyDocRef);
    if (snapshot.exists()) {
      const normalized = normalizeCompanyInfo(snapshot.data());
      saveCachedCompanyInfo(normalized);
      return normalized;
    }
  } catch (err) {
    console.warn('[TK] Error fetching company info once:', err);
  }
  return getCachedCompanyInfo() ?? { ...DEFAULT_COMPANY_INFO };
}
