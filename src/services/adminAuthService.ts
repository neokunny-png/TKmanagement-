import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const SETTINGS_COLLECTION = 'settings';
const AUTH_DOC_ID = 'admin_auth';

// Master passcodes accepted for quick manager access if not changed yet
export const DEFAULT_PASSCODES = ['tk7788', 'admin2026', 'taz0206', 'tkcompany'];

/**
 * Computes SHA-256 hash using native Web Crypto API.
 */
export async function sha256(str: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(str);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback hash implementation if Web Crypto is unavailable
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return 'fb_' + Math.abs(hash).toString(16);
}

/**
 * Generates a random cryptographic salt hex string
 */
function generateSalt(length = 16): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export type PasscodeVerifyErrorCode =
  | 'empty-input'
  | 'wrong-password'
  | 'quota-exceeded'
  | 'permission-denied'
  | 'network-error'
  | 'unknown-error';

export interface PasscodeVerifyResult {
  success: boolean;
  errorCode?: PasscodeVerifyErrorCode;
  firebaseCode?: string;
  message?: string;
}

function classifyAuthFirestoreError(err: any): PasscodeVerifyResult {
  const code = String(err?.code || '').toLowerCase();
  const message = String(err?.message || '').toLowerCase();

  if (code.includes('resource-exhausted') || message.includes('quota')) {
    return {
      success: false,
      errorCode: 'quota-exceeded',
      firebaseCode: 'resource-exhausted',
      message:
        'Firebase 일일 데이터베이스 읽기 할당량이 초과되어 관리자 인증 정보를 조회할 수 없습니다. 할당량 초기화(매일 태평양 표준시 00:00) 후 또는 Firebase 요금제 확인 후 다시 시도해주세요.',
    };
  }

  if (code.includes('permission-denied') || message.includes('missing or insufficient permissions')) {
    return {
      success: false,
      errorCode: 'permission-denied',
      firebaseCode: 'permission-denied',
      message:
        'Firestore 보안 규칙 권한 오류로 관리자 인증 정보를 조회할 수 없습니다. 데이터베이스 권한 설정을 확인해주세요.',
    };
  }

  if (
    code.includes('unavailable') ||
    code.includes('failed-precondition') ||
    message.includes('offline') ||
    message.includes('network') ||
    message.includes('시간이 초과')
  ) {
    return {
      success: false,
      errorCode: 'network-error',
      firebaseCode: code || 'unavailable',
      message:
        '네트워크 또는 Firebase 서버 연결이 원활하지 않아 관리자 인증 정보를 조회할 수 없습니다. 연결 상태를 확인한 후 다시 시도해주세요.',
    };
  }

  return {
    success: false,
    errorCode: 'unknown-error',
    firebaseCode: code || 'unknown',
    message: '관리자 인증 정보를 확인하는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  };
}

/**
 * Verifies the provided master passcode against Firestore settings/admin_auth
 * and returns a structured result distinguishing wrong passwords from Firestore/network errors.
 */
export async function verifyMasterPasscodeWithDetails(
  inputPasscode: string
): Promise<PasscodeVerifyResult> {
  const cleaned = inputPasscode.trim();
  if (!cleaned) {
    return {
      success: false,
      errorCode: 'empty-input',
      message: '관리자 마스터 비밀번호를 입력해주세요.',
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return classifyAuthFirestoreError({ code: 'unavailable', message: 'offline' });
  }

  const READ_TIMEOUT_MS = 10000;
  try {
    const authDocRef = doc(db, SETTINGS_COLLECTION, AUTH_DOC_ID);
    const docSnap = await Promise.race([
      getDoc(authDocRef),
      new Promise<never>((_, reject) =>
        setTimeout(() => {
          const timeoutErr: any = new Error('Firestore 인증 조회 응답 시간이 초과되었습니다.');
          timeoutErr.code = 'unavailable';
          reject(timeoutErr);
        }, READ_TIMEOUT_MS)
      ),
    ]);

    if (docSnap.exists()) {
      const data = docSnap.data();
      if (data && data.passwordHash && data.salt) {
        const computed = await sha256(data.salt + cleaned);
        if (computed === data.passwordHash) {
          return { success: true };
        }
        // Also test lowercased version if user entered case-insensitively
        const computedLower = await sha256(data.salt + cleaned.toLowerCase());
        if (computedLower === data.passwordHash) {
          return { success: true };
        }
        return {
          success: false,
          errorCode: 'wrong-password',
          message: '비밀번호가 일치하지 않습니다. 대소문자 및 입력값을 다시 확인해주세요.',
        };
      }
    }

    // Fallback to default passcodes ONLY when custom password document does not exist yet
    const cleanedLower = cleaned.toLowerCase();
    if (DEFAULT_PASSCODES.includes(cleanedLower)) {
      return { success: true };
    }

    return {
      success: false,
      errorCode: 'wrong-password',
      message: '비밀번호가 일치하지 않습니다. 다시 확인해주세요.',
    };
  } catch (err: any) {
    console.warn('[TK Auth] Firestore admin_auth verification failed:', err?.code || 'unknown');
    return classifyAuthFirestoreError(err);
  }
}

/**
 * Boolean wrapper kept for compatibility.
 */
export async function verifyMasterPasscode(inputPasscode: string): Promise<boolean> {
  const result = await verifyMasterPasscodeWithDetails(inputPasscode);
  return result.success;
}

/**
 * Changes administrator password with strict validation:
 * 1. Current password must be verified
 * 2. New password and confirm must match
 * 3. Minimum length 8 characters
 * 4. Stored exclusively as salt + SHA-256 hash in Firestore. Never plaintext!
 */
export async function changeMasterPassword(
  currentPass: string,
  newPass: string,
  confirmPass: string
): Promise<{ success: boolean; message: string }> {
  // 1. Validate current password
  if (!currentPass.trim()) {
    return { success: false, message: '현재 비밀번호를 입력해주세요.' };
  }

  const verification = await verifyMasterPasscodeWithDetails(currentPass);
  if (!verification.success) {
    return {
      success: false,
      message:
        verification.errorCode === 'wrong-password'
          ? '현재 비밀번호가 올바르지 않습니다.'
          : verification.message || '현재 비밀번호 확인에 실패했습니다.',
    };
  }

  // 2. Validate new password length (minimum 8 characters)
  if (newPass.length < 8) {
    return { success: false, message: '비밀번호는 8자 이상이어야 합니다.' };
  }

  // 3. Validate confirmation match
  if (newPass !== confirmPass) {
    return { success: false, message: '새 비밀번호와 확인 비밀번호가 일치하지 않습니다.' };
  }

  // 4. Generate salt and hash
  const salt = generateSalt(16);
  const passwordHash = await sha256(salt + newPass);

  // 5. Save securely to Firestore (NO PLAINTEXT)
  try {
    const authDocRef = doc(db, SETTINGS_COLLECTION, AUTH_DOC_ID);
    await setDoc(
      authDocRef,
      {
        passwordHash,
        salt,
        updatedAt: Date.now(),
      },
      { merge: true }
    );

    return { success: true, message: '관리자 비밀번호가 변경되었습니다.' };
  } catch (err: any) {
    console.error('[TK Auth] Failed to update admin password in Firestore:', err?.code || 'unknown');
    const classified = classifyAuthFirestoreError(err);
    return {
      success: false,
      message:
        classified.errorCode === 'quota-exceeded' || classified.errorCode === 'permission-denied'
          ? classified.message || '비밀번호 변경 권한 또는 할당량 오류가 발생했습니다.'
          : '비밀번호 변경 중 네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    };
  }
}
