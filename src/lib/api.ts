import { auth } from './firebase';

export class ApiClientError extends Error {
  readonly status: number;
  readonly title: string;

  constructor(status: number, title: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.title = title;
  }
}

export function mapApiErrorStatus(
  status: number,
  serverMessage?: string
): { title: string; message: string } {
  const detail = serverMessage?.trim();

  switch (status) {
    case 401:
      return {
        title: 'Session expired',
        message: detail || 'Please sign in with Google again to continue.',
      };
    case 403:
      return {
        title: 'Access restricted',
        message:
          detail ||
          'You do not have access to this action yet. Complete the required previous steps first.',
      };
    case 404:
      return {
        title: 'Not found',
        message: detail || 'The requested resource could not be found.',
      };
    case 429:
      return {
        title: 'Too many attempts',
        message:
          detail ||
          'You have reached the hourly limit of 10 test attempts for this module. Please wait before trying again.',
      };
    case 400:
      return {
        title: 'Invalid request',
        message: detail || 'Please check your submission and try again.',
      };
    default:
      return {
        title: 'Server error',
        message: detail || 'Something went wrong on the server. Please try again shortly.',
      };
  }
}

/**
 * Calls an authenticated POST /api/* endpoint with the current user's Firebase ID token.
 */
export async function callAuthenticatedApi<TResponse>(
  path: string,
  payload: Record<string, unknown>
): Promise<TResponse> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new ApiClientError(401, 'Sign in required', 'Please sign in with Google to continue.');
  }

  let idToken: string;
  try {
    idToken = await currentUser.getIdToken();
  } catch {
    throw new ApiClientError(
      401,
      'Authentication error',
      'Could not verify your login session. Please sign in again.'
    );
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      0,
      'Network connection issue',
      'Unable to reach the server. Check your internet connection (or ensure `vercel dev` is running locally) and try again.'
    );
  }

  let parsedBody: Record<string, unknown> | null = null;
  try {
    const raw = await response.json();
    if (raw && typeof raw === 'object') {
      parsedBody = raw as Record<string, unknown>;
    }
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    const serverError =
      parsedBody && typeof parsedBody.error === 'string' ? parsedBody.error : undefined;
    const mapped = mapApiErrorStatus(response.status, serverError);
    throw new ApiClientError(response.status, mapped.title, mapped.message);
  }

  return parsedBody as TResponse;
}

/**
 * Calls a public GET /api/* endpoint without authentication.
 */
export async function callPublicGetApi<TResponse>(path: string): Promise<TResponse> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new ApiClientError(
      0,
      'Network connection issue',
      'Unable to reach the verification service. Please check your connection and try again.'
    );
  }

  let parsedBody: Record<string, unknown> | null = null;
  try {
    const raw = await response.json();
    if (raw && typeof raw === 'object') {
      parsedBody = raw as Record<string, unknown>;
    }
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    const serverError =
      parsedBody && typeof parsedBody.error === 'string' ? parsedBody.error : undefined;
    const mapped = mapApiErrorStatus(response.status, serverError);
    throw new ApiClientError(response.status, mapped.title, mapped.message);
  }

  return parsedBody as TResponse;
}
