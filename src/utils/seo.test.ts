import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPageSEO } from './seo';
import { matchRoute, ROUTE_PATHS } from './router';

test('home page SEO includes Organization, WebSite, ProfessionalService, and FAQPage without noindex', () => {
  const seo = buildPageSEO(matchRoute('/'));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://www.xenosis.in/');
  assert.equal(seo.title, 'Xenosis | AI Software, Web & App Development');
  assert.ok(seo.title.length <= 60);
  assert.ok(seo.description.length >= 120 && seo.description.length <= 160);
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('Organization'));
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('ProfessionalService'));
  assert.ok(types.includes('FAQPage'));
});

test('each service page SEO includes Service, FAQPage, and BreadcrumbList schemas', () => {
  const serviceRoutes = [
    ROUTE_PATHS.AI_WEB_APPS,
    ROUTE_PATHS.AEO_SEO,
    ROUTE_PATHS.MOBILE_APPS,
    ROUTE_PATHS.AGENTIC_AI,
    ROUTE_PATHS.DEV_TO_DEPLOYMENT,
  ];

  for (const path of serviceRoutes) {
    const seo = buildPageSEO(matchRoute(path));
    assert.equal(seo.noindex, false);
    assert.equal(seo.canonicalUrl, `https://www.xenosis.in${path}`);
    assert.ok(seo.title.includes('Xenosis'));
    assert.ok(seo.title.length <= 60);
    const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
    const types = graph.map((node) => node['@type']);
    assert.ok(types.includes('Service'), `${path} missing Service schema`);
    assert.ok(types.includes('FAQPage'), `${path} missing FAQPage schema`);
    assert.ok(types.includes('BreadcrumbList'), `${path} missing BreadcrumbList schema`);
  }
});

test('terms page SEO includes BreadcrumbList and is indexable', () => {
  const seo = buildPageSEO(matchRoute(ROUTE_PATHS.TERMS));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://www.xenosis.in/terms-and-conditions');
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('BreadcrumbList'));
});

test('free AI certificate page SEO includes Course, FAQPage, and BreadcrumbList and is indexable', () => {
  const seo = buildPageSEO(matchRoute(ROUTE_PATHS.FREE_AI_CERTIFICATE));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://www.xenosis.in/free-ai-certificate');
  assert.ok(seo.title.includes('Xenosis'));
  assert.ok(seo.title.length <= 60);
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('Course'));
  assert.ok(types.includes('FAQPage'));
  assert.ok(types.includes('BreadcrumbList'));
});

test('protected enrollment, my-courses, course player, test, and certificate routes set noindex true', () => {
  assert.equal(buildPageSEO(matchRoute('/enroll/free-ai-certification')).noindex, true);
  assert.equal(buildPageSEO(matchRoute(ROUTE_PATHS.MY_COURSES)).noindex, true);
  assert.equal(buildPageSEO(matchRoute('/course/free-ai-certification')).noindex, true);
  assert.equal(buildPageSEO(matchRoute('/course/free-ai-certification/module/module-1')).noindex, true);
  assert.equal(buildPageSEO(matchRoute('/course/free-ai-certification/module/module-1/test')).noindex, true);
  assert.equal(buildPageSEO(matchRoute('/course/free-ai-certification/certificate')).noindex, true);
  assert.equal(buildPageSEO(matchRoute('/verify/XEN-AI-2026-AB3K9P')).noindex, true);
});

test('404 route sets noindex true', () => {
  const seo = buildPageSEO(matchRoute('/missing-page'));
  assert.equal(seo.noindex, true);
});
