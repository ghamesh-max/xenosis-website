import { App, cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { Auth, getAuth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';

export class AdminConfigError extends Error {
  readonly statusCode = 500;
  constructor(message: string) {
    super(message);
    this.name = 'AdminConfigError';
    Object.setPrototypeOf(this, AdminConfigError.prototype);
  }
}

function cleanEnvString(raw?: string): string | undefined {
  if (!raw) return undefined;
  let val = raw.trim();
  if (val.endsWith(',')) {
    val = val.slice(0, -1).trim();
  }
  while (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val || undefined;
}

function normalizePrivateKey(raw?: string): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim();

  // Support pasting an entire service-account JSON object into FIREBASE_PRIVATE_KEY
  if (key.startsWith('{')) {
    try {
      const parsed = JSON.parse(key) as Record<string, unknown>;
      if (parsed && typeof parsed.private_key === 'string') {
        key = parsed.private_key.trim();
      }
    } catch {
      // Fall through to string normalization
    }
  }

  // Strip JSON property prefix if user copied `"private_key": "..."`
  key = key.replace(/^["']?private_key["']?\s*[:=]\s*/i, '').trim();

  // Strip trailing comma from JSON copy-paste
  if (key.endsWith(',')) {
    key = key.slice(0, -1).trim();
  }

  // Strip surrounding quotes (single or double)
  while (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }

  // Convert escaped newlines (single or double-escaped), CRLF, and escaped slashes
  key = key
    .replace(/\\\\r\\\\n/g, '\n')
    .replace(/\\\\n/g, '\n')
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\\//g, '/')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  // Support base64-encoded PEM strings
  if (!key.includes('BEGIN') && /^[A-Za-z0-9+/=\s]+$/.test(key)) {
    try {
      const decoded = Buffer.from(key.replace(/\s+/g, ''), 'base64').toString('utf8');
      if (decoded.includes('BEGIN')) {
        key = decoded.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
      }
    } catch {
      // Not base64-encoded PEM
    }
  }

  // Reconstruct canonical PEM formatting (handles single-line space-collapsed keys)
  const pemMatch = key.match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/);
  if (pemMatch) {
    const label = pemMatch[1].trim();
    const base64Body = pemMatch[2].replace(/[^A-Za-z0-9+/=]/g, '');
    const wrappedBody = base64Body.match(/.{1,64}/g)?.join('\n') || base64Body;
    return `-----BEGIN ${label}-----\n${wrappedBody}\n-----END ${label}-----\n`;
  }

  // If user pasted raw PKCS#8 base64 body without BEGIN/END headers
  const stripped = key.replace(/\s+/g, '');
  if (stripped.length > 200 && /^[A-Za-z0-9+/=]+$/.test(stripped)) {
    const wrappedBody = stripped.match(/.{1,64}/g)?.join('\n') || stripped;
    return `-----BEGIN PRIVATE KEY-----\n${wrappedBody}\n-----END PRIVATE KEY-----\n`;
  }

  return key;
}

function normalizeDatabaseId(rawId?: string): string | undefined {
  const cleaned = cleanEnvString(rawId);
  if (!cleaned) return undefined;
  const lower = cleaned.toLowerCase();
  if (lower === 'default' || lower === '(default)') {
    return undefined;
  }
  return cleaned;
}

function getOrInitializeAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  let projectId = cleanEnvString(process.env.FIREBASE_PROJECT_ID);
  let clientEmail = cleanEnvString(process.env.FIREBASE_CLIENT_EMAIL);
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (rawPrivateKey && rawPrivateKey.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawPrivateKey.trim()) as Record<string, unknown>;
      if (!projectId && typeof parsed.project_id === 'string') {
        projectId = cleanEnvString(parsed.project_id);
      }
      if (!clientEmail && typeof parsed.client_email === 'string') {
        clientEmail = cleanEnvString(parsed.client_email);
      }
    } catch {
      // Ignore JSON parse fallback
    }
  }

  const privateKey = normalizePrivateKey(rawPrivateKey);

  if (!projectId || !clientEmail || !privateKey) {
    throw new AdminConfigError(
      'Server authentication is not configured yet. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in your environment variables.'
    );
  }

  try {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Invalid service account credential.';
    throw new AdminConfigError(`Firebase Admin initialization failed: ${detail}`);
  }
}

let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getAdminAuth(): Auth {
  if (!cachedAuth) {
    cachedAuth = getAuth(getOrInitializeAdminApp());
  }
  return cachedAuth;
}

export function getAdminDb(): Firestore {
  if (!cachedDb) {
    const app = getOrInitializeAdminApp();
    const databaseId = normalizeDatabaseId(
      process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID
    );
    cachedDb = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  }
  return cachedDb;
}

function createLazyProxy<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      const instance = getter();
      const value = Reflect.get(instance, prop, instance);
      return typeof value === 'function' ? value.bind(instance) : value;
    },
  });
}

export const adminAuth: Auth = createLazyProxy(getAdminAuth);
export const adminDb: Firestore = createLazyProxy(getAdminDb);
