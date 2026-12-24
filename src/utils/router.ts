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
  WORKSHOP: '/workshop',
  FREE_AI_CERTIFICATE: '/free-ai-certificate',
  FREE_PYTHON_CERTIFICATE: '/free-python-certificate',
  MY_COURSES: '/my-courses',
  TERMS: '/terms-and-conditions',
} as const;

export function getEnrollPath(courseId: string): string {
  return `/enroll/${encodeURIComponent(courseId)}`;
}

export function getCoursePath(courseId: string): string {
  return `/course/${encodeURIComponent(courseId)}`;
}

export function getModulePath(courseId: string, moduleId: string): string {
  return `/course/${encodeURIComponent(courseId)}/module/${encodeURIComponent(moduleId)}`;
}

export function getModuleTestPath(courseId: string, moduleId: string): string {
  return `/course/${encodeURIComponent(courseId)}/module/${encodeURIComponent(moduleId)}/test`;
}

export function getCertificatePath(courseId: string): string {
  return `/course/${encodeURIComponent(courseId)}/certificate`;
}

export function getVerifyPath(certId: string): string {
  return `/verify/${encodeURIComponent(certId)}`;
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
  | { page: 'workshop'; path: '/workshop' }
  | { page: 'free-ai-certificate'; path: '/free-ai-certificate' }
  | { page: 'free-python-certificate'; path: '/free-python-certificate' }
  | { page: 'enroll'; path: string; courseId: string }
  | { page: 'my-courses'; path: '/my-courses' }
  | { page: 'course-detail'; path: string; courseId: string }
  | { page: 'module-player'; path: string; courseId: string; moduleId: string }
  | { page: 'module-test'; path: string; courseId: string; moduleId: string }
  | { page: 'course-certificate'; path: string; courseId: string }
  | { page: 'verify-certificate'; path: string; certId: string }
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

  if (normalized === ROUTE_PATHS.WORKSHOP || normalized === '/workshops') {
    return { page: 'workshop', path: '/workshop' };
  }

  if (normalized === ROUTE_PATHS.FREE_AI_CERTIFICATE || normalized === '/free-ai-certification') {
    return { page: 'free-ai-certificate', path: '/free-ai-certificate' };
  }

  if (
    normalized === ROUTE_PATHS.FREE_PYTHON_CERTIFICATE ||
    normalized === '/free-python-certification' ||
    normalized === '/python-certification'
  ) {
    return { page: 'free-python-certificate', path: '/free-python-certificate' };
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

  if (normalized.startsWith('/course/')) {
    const segments = normalized.slice('/course/'.length).split('/');
    const validId = /^[a-zA-Z0-9_-]{1,100}$/;

    if (segments.length === 1 && validId.test(segments[0])) {
      return { page: 'course-detail', path: normalized, courseId: segments[0] };
    }

    if (segments.length === 2 && validId.test(segments[0]) && segments[1] === 'certificate') {
      return { page: 'course-certificate', path: normalized, courseId: segments[0] };
    }

    if (segments.length === 3 && validId.test(segments[0]) && segments[1] === 'module' && validId.test(segments[2])) {
      return {
        page: 'module-player',
        path: normalized,
        courseId: segments[0],
        moduleId: segments[2],
      };
    }

    if (
      segments.length === 4 &&
      validId.test(segments[0]) &&
      segments[1] === 'module' &&
      validId.test(segments[2]) &&
      segments[3] === 'test'
    ) {
      return {
        page: 'module-test',
        path: normalized,
        courseId: segments[0],
        moduleId: segments[2],
      };
    }
  }

  if (normalized.startsWith('/verify/')) {
    const rawCertId = normalized.slice('/verify/'.length);
    if (rawCertId && !rawCertId.includes('/')) {
      return {
        page: 'verify-certificate',
        path: normalized,
        certId: decodeURIComponent(rawCertId),
      };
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
export function isNavItemActive(
  currentPath: string,
  item: 'home' | 'services' | 'workshop' | 'about' | 'contact'
): boolean {
  const normalized = normalizePath(currentPath);
  if (item === 'home') return normalized === '/';
  if (item === 'services') return normalized.startsWith('/services/');
  if (item === 'workshop') {
    return (
      normalized === ROUTE_PATHS.WORKSHOP ||
      normalized === '/workshops' ||
      normalized === ROUTE_PATHS.FREE_AI_CERTIFICATE ||
      normalized === '/free-ai-certification' ||
      normalized === ROUTE_PATHS.FREE_PYTHON_CERTIFICATE ||
      normalized === '/free-python-certification' ||
      normalized === '/python-certification'
    );
  }
  return false;
}
