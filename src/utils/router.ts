/**
 * Lightweight client-side route definitions and path matching utilities.
 * Keeps routing deterministic and unit-testable with node:test.
 */

export const ROUTE_PATHS = {
  HOME: '/',
  AI_WEB_APPS: '/services/ai-web-applications',
  AEO_SEO: '/services/aeo-seo',
  MOBILE_APPS: '/services/mobile-app-development',
  AGENTIC_AI: '/services/agentic-ai-development',
  DEV_TO_DEPLOYMENT: '/services/development-to-deployment',
  FREE_AI_CERTIFICATE: '/free-ai-certificate',
  FREE_AI_CERTIFICATION: '/free-ai-certification',
  MY_COURSES: '/my-courses',
  TERMS: '/terms-and-conditions',
} as const;

export function getEnrollPath(courseId: string): string {
  return `/enroll/${encodeURIComponent(courseId)}`;
}

export const SERVICE_SLUGS = [
  'ai-web-applications',
  'aeo-seo',
  'mobile-app-development',
  'agentic-ai-development',
  'development-to-deployment',
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export type RouteMatch =
  | { page: 'home'; path: '/' }
  | { page: 'service'; path: string; slug: ServiceSlug }
  | { page: 'free-ai-certificate'; path: '/free-ai-certificate' }
  | { page: 'free-ai-certification'; path: '/free-ai-certification' }
  | { page: 'enroll'; path: string; courseId: string }
  | { page: 'my-courses'; path: '/my-courses' }
  | { page: 'terms'; path: '/terms-and-conditions' }
  | { page: 'not-found'; path: string };

/**
 * Normalizes a pathname by removing trailing slashes (except root '/')
 * and ensuring a leading slash.
 */
export function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

/**
 * Matches a pathname against known application routes.
 */
export function matchRoute(pathname: string): RouteMatch {
  const normalized = normalizePath(pathname);

  if (normalized === ROUTE_PATHS.HOME) {
    return { page: 'home', path: '/' };
  }

  if (normalized === ROUTE_PATHS.FREE_AI_CERTIFICATE) {
    return { page: 'free-ai-certificate', path: '/free-ai-certificate' };
  }

  if (normalized === ROUTE_PATHS.FREE_AI_CERTIFICATION) {
    return { page: 'free-ai-certification', path: '/free-ai-certification' };
  }

  if (normalized === ROUTE_PATHS.MY_COURSES) {
    return { page: 'my-courses', path: '/my-courses' };
  }

  if (normalized.startsWith('/enroll/')) {
    const courseId = normalized.slice('/enroll/'.length);
    if (courseId && /^[a-zA-Z0-9_-]{1,100}$/.test(courseId)) {
      return { page: 'enroll', path: normalized, courseId };
    }
  }

  if (normalized === ROUTE_PATHS.TERMS) {
    return { page: 'terms', path: '/terms-and-conditions' };
  }

  if (normalized.startsWith('/services/')) {
    const slug = normalized.replace('/services/', '');
    if ((SERVICE_SLUGS as readonly string[]).includes(slug)) {
      return {
        page: 'service',
        path: normalized,
        slug: slug as ServiceSlug,
      };
    }
  }

  return { page: 'not-found', path: normalized };
}

/**
 * Determines whether a navbar section or route is active.
 */
export function isNavItemActive(currentPath: string, item: 'home' | 'services' | 'about' | 'contact'): boolean {
  const normalized = normalizePath(currentPath);
  if (item === 'home') return normalized === '/';
  if (item === 'services') return normalized.startsWith('/services/');
  return false;
}
