import crypto from 'node:crypto';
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

function stripOuterQuotes(value: string): string {
  let out = value.trim();
  // Normalize curly quotes that sometimes creep in from rich-text editors
  out = out.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  if (out.endsWith(',')) {
    out = out.slice(0, -1).trim();
  }
  while (
    out.length >= 2 &&
    ((out.startsWith('"') && out.endsWith('"')) ||
      (out.startsWith("'") && out.endsWith("'")) ||
      (out.startsWith('`') && out.endsWith('`')))
  ) {
    out = out.slice(1, -1).trim();
    if (out.endsWith(',')) {
      out = out.slice(0, -1).trim();
    }
  }
  // Unwrap escaped outer quotes (e.g. \"-----BEGIN...-----\")
  if (out.startsWith('\\"') && out.endsWith('\\"') && out.length > 4) {
    out = out.slice(2, -2).trim();
  }
  return out;
}

function tryCreatePrivateKey(pem: string): { ok: true } | { ok: false; reason: string } {
  try {
    crypto.createPrivateKey(pem);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown openssl error';
    return { ok: false, reason: msg };
  }
}

function formatPem(label: string, base64Body: string): string {
  const cleaned = base64Body.replace(/[^A-Za-z0-9+/=]/g, '');
  const wrapped = cleaned.match(/.{1,64}/g)?.join('\n') || cleaned;
  return `-----BEGIN ${label}-----\n${wrapped}\n-----END ${label}-----\n`;
}

function stripBackslashLostNewlines(rawBody: string, label: string): string[] {
  const candidates: string[] = [];
  const compact = rawBody.replace(/\s+/g, '');

  // Pattern 1: literal "rn" inserted in place of "\r\n" (every 64 base64 chars, plus optional leading/trailing "rn")
  const rnSplit = compact.replace(/^rn/, '').replace(/rn$/, '').split('rn');
  if (rnSplit.length > 10 && rnSplit.slice(0, -1).every((line) => line.length === 64)) {
    candidates.push(formatPem(label, rnSplit.join('')));
  }

  // Pattern 2: literal "n" inserted in place of "\n" (every 64 base64 chars, plus optional leading/trailing "n")
  const nTrimmed = compact.replace(/^n/, '').replace(/n$/, '');
  const nSegments: string[] = [];
  let cursor = 0;
  let patternMatched = nTrimmed.length > 200;
  while (patternMatched && cursor < nTrimmed.length) {
    const remaining = nTrimmed.length - cursor;
    if (remaining <= 64) {
      nSegments.push(nTrimmed.slice(cursor));
      cursor = nTrimmed.length;
    } else if (nTrimmed[cursor + 64] === 'n') {
      nSegments.push(nTrimmed.slice(cursor, cursor + 64));
      cursor += 65;
    } else {
      patternMatched = false;
    }
  }
  if (patternMatched && nSegments.length > 10) {
    candidates.push(formatPem(label, nSegments.join('')));
  }

  return candidates;
}

function extractPrivateKeyFromJsonLike(input: string): string | undefined {
  // 1. Valid JSON object
  if (input.startsWith('{')) {
    try {
      const parsed = JSON.parse(input) as Record<string, unknown>;
      if (parsed && typeof parsed.private_key === 'string') {
        return parsed.private_key.trim();
      }
    } catch {
      // Fall through to regex extraction for partially escaped/broken JSON
    }
  }

  // 2. Regex extraction for `"private_key": "..."` or `\"private_key\": \"...\"`
  const jsonFieldMatch = input.match(
    /(?:\\?["'])?private_key(?:\\?["'])?\s*[:=]\s*\\?["']([\s\S]*?)\\?["'](?:\s*[,}]|$)/i
  );
  if (jsonFieldMatch && jsonFieldMatch[1]) {
    return jsonFieldMatch[1].trim();
  }

  return undefined;
}

function diagnoseKeyFormat(raw: string, normalized: string, opensslReason?: string): string {
  const len = raw.trim().length;
  const trimmed = raw.trim();
  const hasBegin = /BEGIN/i.test(trimmed);
  const hasEnd = /END/i.test(trimmed);
  const hasPrivateKeyLabel = /PRIVATE\s*KEY/i.test(trimmed);
  const hasJsonBrace = trimmed.includes('{');
  const isHex40 = /^[0-9a-f]{40}$/i.test(trimmed.replace(/^["']|["']$/g, ''));
  const hasUrlEnc = /%(?:0A|0D|2B|2F|3D)/i.test(trimmed);
  const hasLiteralEscN = trimmed.includes('\\n');
  const hasRealNewline = trimmed.includes('\n');

  const bodyMatch = normalized.match(/-----BEGIN [A-Z0-9 ]+-----([\s\S]*?)-----END [A-Z0-9 ]+-----/);
  const bodyLen = bodyMatch ? bodyMatch[1].replace(/\s+/g, '').length : 0;

  if (isHex40) {
    return 'It looks like you pasted "private_key_id" (40-char hex) instead of "private_key".';
  }
  if (!hasBegin && !hasEnd) {
    return `Missing "-----BEGIN PRIVATE KEY-----" and "-----END PRIVATE KEY-----" headers (length: ${len}, json: ${hasJsonBrace}, urlEncoded: ${hasUrlEnc}).`;
  }
  if (hasBegin && !hasEnd) {
    return `The private key appears truncated — missing "-----END PRIVATE KEY-----" (length: ${len}, hasLiteralBackslashN: ${hasLiteralEscN}, hasNewline: ${hasRealNewline}).`;
  }
  if (!hasPrivateKeyLabel) {
    return `PEM header found, but it does not appear to be a private key (length: ${len}).`;
  }
  if (bodyLen > 0 && bodyLen < 1200) {
    return `Private key body looks too short or truncated (base64 length: ${bodyLen}, expected ~1600+).`;
  }
  return `Key could not be decoded (length: ${len}, bodyLen: ${bodyLen}, bodyMod4: ${bodyLen % 4}, hasLiteralBackslashN: ${hasLiteralEscN}, hasNewline: ${hasRealNewline}${opensslReason ? `, openssl: ${opensslReason}` : ''}).`;
}

function normalizePrivateKey(raw?: string): { key?: string; rawLength: number } {
  if (!raw) return { key: undefined, rawLength: 0 };
  const rawLength = raw.length;
  let key = stripOuterQuotes(raw);

  // URL-decode if the secret appears percent-encoded (e.g. from copy/paste or URI encoding)
  if (!key.includes('\n') && /%(?:0A|0D|2B|2F|3D|20|22)/i.test(key)) {
    try {
      key = decodeURIComponent(key);
      key = stripOuterQuotes(key);
    } catch {
      // Keep original if not valid URI component
    }
  }

  // Support pasting an entire service-account JSON object or `"private_key": "..."` snippet
  const extracted = extractPrivateKeyFromJsonLike(key);
  if (extracted) {
    key = stripOuterQuotes(extracted);
  }

  // Convert escaped newlines (single/double/triple-escaped), Unicode escapes, CRLF, and escaped slashes
  key = key
    .replace(/\\+u000[aA]/g, '\n')
    .replace(/\\+u000[dD]/g, '')
    .replace(/\\+x0[aA]/g, '\n')
    .replace(/\\+x0[dD]/g, '')
    .replace(/\\+r\\+n/g, '\n')
    .replace(/\\+n/g, '\n')
    .replace(/\\+r/g, '\n')
    .replace(/\\\//g, '/')
    .replace(/\\"/g, '"')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  // Strip any quotes left after unescaping
  key = stripOuterQuotes(key);

  // Normalize en/em-dashes or spaces inside PEM markers (e.g. "-----BEGINPRIVATEKEY-----")
  key = key
    .replace(/[–—−]/g, '-')
    .replace(/-{2,}\s*BEGIN\s*PRIVATE\s*KEY\s*-{2,}/gi, '-----BEGIN PRIVATE KEY-----')
    .replace(/-{2,}\s*END\s*PRIVATE\s*KEY\s*-{2,}/gi, '-----END PRIVATE KEY-----')
    .replace(/-{2,}\s*BEGIN\s*RSA\s*PRIVATE\s*KEY\s*-{2,}/gi, '-----BEGIN RSA PRIVATE KEY-----')
    .replace(/-{2,}\s*END\s*RSA\s*PRIVATE\s*KEY\s*-{2,}/gi, '-----END RSA PRIVATE KEY-----');

  // Support base64-encoded full PEM strings
  if (!key.includes('BEGIN') && /^[A-Za-z0-9+/=\s_-]+$/.test(key)) {
    try {
      const normalizedB64 = key.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
      const decoded = Buffer.from(normalizedB64, 'base64').toString('utf8');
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
    const rawBody = pemMatch[2];
    const primary = formatPem(label, rawBody);
    if (tryCreatePrivateKey(primary).ok) {
      return { key: primary, rawLength };
    }

    // Attempt recovery if literal backslashes before \n or \r\n were stripped by an env var importer
    for (const recovered of stripBackslashLostNewlines(rawBody, label)) {
      if (tryCreatePrivateKey(recovered).ok) {
        return { key: recovered, rawLength };
      }
    }

    return { key: primary, rawLength };
  }

  // If user pasted raw PKCS#8 base64 body without BEGIN/END headers
  const stripped = key.replace(/\s+/g, '');
  if (stripped.length > 200 && /^[A-Za-z0-9+/=]+$/.test(stripped)) {
    return { key: formatPem('PRIVATE KEY', stripped), rawLength };
  }

  return { key, rawLength };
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

  if (rawPrivateKey) {
    const cleanedRaw = stripOuterQuotes(rawPrivateKey);
    if (cleanedRaw.startsWith('{')) {
      try {
        const parsed = JSON.parse(cleanedRaw) as Record<string, unknown>;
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
  }

  const { key: privateKey } = normalizePrivateKey(rawPrivateKey);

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
    if (detail.toLowerCase().includes('private key')) {
      const check = tryCreatePrivateKey(privateKey);
      const hint = diagnoseKeyFormat(
        rawPrivateKey || '',
        privateKey,
        check.ok ? undefined : check.reason
      );
      throw new AdminConfigError(`Firebase Admin initialization failed: ${detail} ${hint}`);
    }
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
