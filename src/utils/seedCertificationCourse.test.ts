import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COURSE_ADMIN_EMAIL,
  DEFAULT_OFFER_DURATION_DAYS,
  isCourseAdminEmail,
  buildDefaultCourseSeedData,
  buildStarterModuleSeedDocs,
} from './seedCertificationCourse';
import { FREE_AI_CERT_COURSE_ID } from '../data/certificationData';
import { isCoursePublished } from './enrollment';

test('isCourseAdminEmail matches admin email case-insensitively with whitespace trimmed', () => {
  assert.equal(isCourseAdminEmail(COURSE_ADMIN_EMAIL), true);
  assert.equal(isCourseAdminEmail('  GHAMESHRAHANGDALE83@GMAIL.COM  '), true);
  assert.equal(isCourseAdminEmail('student@example.com'), false);
  assert.equal(isCourseAdminEmail(''), false);
  assert.equal(isCourseAdminEmail(null), false);
  assert.equal(isCourseAdminEmail(undefined), false);
});

test('buildDefaultCourseSeedData produces a published course document with valid defaults', () => {
  const fixedNow = Date.UTC(2026, 0, 1, 0, 0, 0);
  const seed = buildDefaultCourseSeedData(DEFAULT_OFFER_DURATION_DAYS, fixedNow);

  assert.equal(seed.slug, FREE_AI_CERT_COURSE_ID);
  assert.equal(seed.status, 'published');
  assert.equal(isCoursePublished({ ...seed }), true);
  assert.ok(seed.title.length > 5);
  assert.ok(seed.description.length > 10);
  assert.equal(typeof seed.price, 'number');
  assert.ok(seed.price > 0);
  assert.equal(seed.offerPrice, 0);
  assert.equal(seed.totalModules, 3);
  assert.ok(seed.estimatedHours > 0);
  assert.equal(
    seed.offerEndsAtDate.getTime(),
    fixedNow + DEFAULT_OFFER_DURATION_DAYS * 24 * 60 * 60 * 1000
  );
});

test('buildDefaultCourseSeedData falls back to default offer duration when invalid days passed', () => {
  const fixedNow = Date.UTC(2026, 0, 1, 0, 0, 0);
  const seed = buildDefaultCourseSeedData(-5, fixedNow);
  assert.equal(
    seed.offerEndsAtDate.getTime(),
    fixedNow + DEFAULT_OFFER_DURATION_DAYS * 24 * 60 * 60 * 1000
  );
});

test('buildStarterModuleSeedDocs returns 3 ordered Markdown modules matching Firestore schema', () => {
  const docs = buildStarterModuleSeedDocs();
  assert.equal(docs.length, 3);
  assert.deepEqual(
    docs.map((d) => d.id),
    ['module-1', 'module-2', 'module-3']
  );
  assert.deepEqual(
    docs.map((d) => d.data.order),
    [1, 2, 3]
  );

  for (const mod of docs) {
    assert.ok(mod.data.title.trim().length > 0);
    assert.ok(mod.data.summary.trim().length > 0);
    assert.ok(mod.data.content.includes('# '));
    assert.ok(mod.data.passPercent >= 50 && mod.data.passPercent <= 100);
  }
});
