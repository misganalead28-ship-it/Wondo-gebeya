import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from './firebase-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  void isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics errors when blocked by browser privacy settings
    });
}

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const logOut = () => signOut(auth);

const GUEST_ID_KEY = 'aw_guest_id';
const GUEST_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let memoryGuestId = '';

function generateGuestUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getGuestId(): string {
  if (typeof window === 'undefined') return '';

  // 1. Try localStorage (persists across sessions)
  try {
    const fromLocal = window.localStorage.getItem(GUEST_ID_KEY);
    if (fromLocal && GUEST_UUID_REGEX.test(fromLocal)) {
      memoryGuestId = fromLocal;
      return fromLocal;
    }
  } catch {
    // Storage may be blocked inside sandboxed iframes or strict privacy modes
  }

  // 2. Try sessionStorage (persists for the current tab)
  try {
    const fromSession = window.sessionStorage.getItem(GUEST_ID_KEY);
    if (fromSession && GUEST_UUID_REGEX.test(fromSession)) {
      memoryGuestId = fromSession;
      try {
        window.localStorage.setItem(GUEST_ID_KEY, fromSession);
      } catch {
        // Ignore if localStorage is read-only/blocked
      }
      return fromSession;
    }
  } catch {
    // Ignore sessionStorage errors
  }

  // 3. Reuse in-memory ID if storage APIs are blocked
  if (memoryGuestId && GUEST_UUID_REGEX.test(memoryGuestId)) {
    return memoryGuestId;
  }

  // 4. Generate a fresh CSPRNG UUID and persist wherever allowed
  const generated = generateGuestUuid();
  memoryGuestId = generated;
  try {
    window.localStorage.setItem(GUEST_ID_KEY, generated);
  } catch {
    // Ignore
  }
  try {
    window.sessionStorage.setItem(GUEST_ID_KEY, generated);
  } catch {
    // Ignore
  }
  return generated;
}

async function buildAuthHeaders(init: RequestInit = {}): Promise<Headers> {
  const headers = new Headers(init.headers);
  const guestId = getGuestId();
  if (guestId) {
    headers.set('X-Guest-Id', guestId);
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = await buildAuthHeaders(init);
  return fetch(input, { ...init, headers });
}

export async function optionalAuthFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = await buildAuthHeaders(init);
  return fetch(input, { ...init, headers });
}
