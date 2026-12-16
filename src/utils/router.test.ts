import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePath, matchRoute, isNavItemActive, ROUTE_PATHS } from './router';

test('normalizePath strips trailing slashes and preserves root', () => {
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath(''), '/');
  assert.equal(normalizePath('/services/aeo-seo/'), '/services/aeo-seo');
  assert.equal(normalizePath('/terms-and-conditions/?ref=footer#top'), '/terms-and-conditions');
});

test('matchRoute resolves home, all 5 service pages, terms, and 404', () => {
  assert.deepEqual(matchRoute('/'), { page: 'home', path: '/' });
  assert.deepEqual(matchRoute(ROUTE_PATHS.AI_WEB_APPS), {
    page: 'service',
    path: '/services/ai-web-applications',
    slug: 'ai-web-applications',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.AEO_SEO), {
    page: 'service',
    path: '/services/aeo-seo',
    slug: 'aeo-seo',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.MOBILE_APPS), {
    page: 'service',
    path: '/services/mobile-app-development',
    slug: 'mobile-app-development',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.AGENTIC_AI), {
    page: 'service',
    path: '/services/agentic-ai-development',
    slug: 'agentic-ai-development',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.DEV_TO_DEPLOYMENT), {
    page: 'service',
    path: '/services/development-to-deployment',
    slug: 'development-to-deployment',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.FREE_AI_CERTIFICATE), {
    page: 'free-ai-certificate',
    path: '/free-ai-certificate',
  });
  assert.deepEqual(matchRoute('/free-ai-certification'), {
    page: 'free-ai-certificate',
    path: '/free-ai-certificate',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.MY_COURSES), {
    page: 'my-courses',
    path: '/my-courses',
  });
  assert.deepEqual(matchRoute('/enroll/free-ai-certification'), {
    page: 'enroll',
    path: '/enroll/free-ai-certification',
    courseId: 'free-ai-certification',
  });
  assert.deepEqual(matchRoute('/course/free-ai-certification'), {
    page: 'course-detail',
    path: '/course/free-ai-certification',
    courseId: 'free-ai-certification',
  });
  assert.deepEqual(matchRoute('/course/free-ai-certification/module/module-1'), {
    page: 'module-player',
    path: '/course/free-ai-certification/module/module-1',
    courseId: 'free-ai-certification',
    moduleId: 'module-1',
  });
  assert.deepEqual(matchRoute('/course/free-ai-certification/module/module-1/test'), {
    page: 'module-test',
    path: '/course/free-ai-certification/module/module-1/test',
    courseId: 'free-ai-certification',
    moduleId: 'module-1',
  });
  assert.deepEqual(matchRoute('/course/free-ai-certification/certificate'), {
    page: 'course-certificate',
    path: '/course/free-ai-certification/certificate',
    courseId: 'free-ai-certification',
  });
  assert.deepEqual(matchRoute('/verify/XEN-AI-2026-AB3K9P'), {
    page: 'verify-certificate',
    path: '/verify/XEN-AI-2026-AB3K9P',
    certId: 'XEN-AI-2026-AB3K9P',
  });
  assert.deepEqual(matchRoute(ROUTE_PATHS.TERMS), {
    page: 'terms',
    path: '/terms-and-conditions',
  });
  assert.deepEqual(matchRoute('/services/unknown-service'), {
    page: 'not-found',
    path: '/services/unknown-service',
  });
  assert.deepEqual(matchRoute('/does-not-exist'), {
    page: 'not-found',
    path: '/does-not-exist',
  });
});

test('isNavItemActive reports active state accurately', () => {
  assert.equal(isNavItemActive('/', 'home'), true);
  assert.equal(isNavItemActive('/', 'services'), false);
  assert.equal(isNavItemActive('/services/aeo-seo', 'services'), true);
  assert.equal(isNavItemActive('/services/aeo-seo', 'home'), false);
  assert.equal(isNavItemActive('/terms-and-conditions', 'home'), false);
  assert.equal(isNavItemActive('/terms-and-conditions', 'services'), false);
});
