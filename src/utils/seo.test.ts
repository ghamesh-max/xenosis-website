import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPageSEO } from './seo';
import { matchRoute, ROUTE_PATHS } from './router';

test('home page SEO includes Organization, ProfessionalService, and FAQPage without noindex', () => {
  const seo = buildPageSEO(matchRoute('/'));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://xenosis.in/');
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('Organization'));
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
    assert.equal(seo.canonicalUrl, `https://xenosis.in${path}`);
    assert.ok(seo.title.includes('Xenosis IT Solutions'));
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
  assert.equal(seo.canonicalUrl, 'https://xenosis.in/terms-and-conditions');
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('BreadcrumbList'));
});

test('free AI certificate page SEO includes Course and BreadcrumbList and is indexable', () => {
  const seo = buildPageSEO(matchRoute(ROUTE_PATHS.FREE_AI_CERTIFICATE));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://xenosis.in/free-ai-certificate');
  assert.ok(seo.title.includes('AI for All'));
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('Course'));
  assert.ok(types.includes('BreadcrumbList'));
});

test('free AI certification landing page SEO includes Course, FAQPage, and BreadcrumbList and is indexable', () => {
  const seo = buildPageSEO(matchRoute(ROUTE_PATHS.FREE_AI_CERTIFICATION));
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://xenosis.in/free-ai-certification');
  assert.ok(seo.title.includes('Free AI Certification'));
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const types = graph.map((node) => node['@type']);
  assert.ok(types.includes('Course'));
  assert.ok(types.includes('FAQPage'));
  assert.ok(types.includes('BreadcrumbList'));
});

test('protected enrollment and my-courses routes set noindex true', () => {
  assert.equal(buildPageSEO(matchRoute('/enroll/free-ai-certification')).noindex, true);
  assert.equal(buildPageSEO(matchRoute(ROUTE_PATHS.MY_COURSES)).noindex, true);
});

test('404 route sets noindex true', () => {
  const seo = buildPageSEO(matchRoute('/missing-page'));
  assert.equal(seo.noindex, true);
});
