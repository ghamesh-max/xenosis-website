import { getAdminAuth } from './admin.ts';

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export class UnauthorizedError extends Error {
  readonly statusCode = 401;
  constructor(message: string = 'Authentication required.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string | undefined {
  const target = name.toLowerCase();
  for (const [key, val] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      if (Array.isArray(val)) return val[0];
      return val;
    }
  }
  return undefined;
}

/**
 * Verifies the Firebase ID token from `Authorization: Bearer <token>` and returns the UID.
 * Throws UnauthorizedError (401) if missing or invalid.
 */
export async function verifyUser(req: ApiRequest): Promise<string> {
  const authHeader = getHeaderValue(req.headers, 'authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or malformed Authorization Bearer token.');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new UnauthorizedError('Empty Authorization Bearer token.');
  }

  const adminAuth = getAdminAuth();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded?.uid) {
      throw new UnauthorizedError('Invalid authentication token.');
    }
    return decoded.uid;
  } catch {
    throw new UnauthorizedError('Invalid or expired authentication token.');
  }
}

export function requireMethod(req: ApiRequest, res: ApiResponse, allowedMethod: 'POST' | 'GET'): boolean {
  if (req.method !== allowedMethod) {
    res.setHeader('Allow', allowedMethod);
    res.status(405).json({ error: `Method not allowed. Use ${allowedMethod}.` });
    return false;
  }
  return true;
}

export function parseJsonBody(req: ApiRequest): Record<string, unknown> {
  if (req.body === null || req.body === undefined) {
    return {};
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  if (typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  return {};
}

export function isValidFirestoreId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value.trim());
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
