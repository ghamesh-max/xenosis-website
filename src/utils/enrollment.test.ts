import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEnrollmentDocId,
  parseFirestoreTimestamp,
  isCoursePublished,
  isOfferExpired,
  validateEnrollmentForm,
  buildEnrollmentPayload,
  getEnrollmentFirestoreErrorMessage,
  formatCourseStatusBadge,
  EnrollmentFormValues,
} from './enrollment';

const baseStudentForm: EnrollmentFormValues = {
  fullName: '  Aarav Sharma  ',
  mobile: ' 9876543210 ',
  inspiration: '  Want to build practical GenAI applications for my final year project.  ',
  status: 'student',
  education: '  B.Tech CSE, 3rd Year  ',
  experience: '5',
  designation: 'Should be ignored for student',
  acceptTerms: true,
};

const baseProfessionalForm: EnrollmentFormValues = {
  fullName: 'Priya Nair',
  mobile: '7890123456',
  inspiration: 'Upskilling on Generative AI and autonomous agents for work.',
  status: 'professional',
  education: 'Should be ignored for professional',
  experience: '3.5',
  designation: '  Backend Engineer  ',
  acceptTerms: true,
};

test('getEnrollmentDocId builds deterministic {uid}_{courseId} key', () => {
  assert.equal(
    getEnrollmentDocId('user123', 'free-ai-certification'),
    'user123_free-ai-certification'
  );
});

test('isCoursePublished accepts published/active/omitted status and rejects draft, archived, or published:false', () => {
  assert.equal(isCoursePublished({ status: 'published' }), true);
  assert.equal(isCoursePublished({ status: 'active' }), true);
  assert.equal(isCoursePublished({ published: true }), true);
  assert.equal(isCoursePublished({ title: 'AI for All' }), true);
  assert.equal(isCoursePublished({ status: 'draft' }), false);
  assert.equal(isCoursePublished({ status: 'archived' }), false);
  assert.equal(isCoursePublished({ published: false }), false);
  assert.equal(isCoursePublished({ status: 'published', published: false }), false);
  assert.equal(isCoursePublished(null), false);
});

test('isOfferExpired and parseFirestoreTimestamp detect past vs future offer end dates', () => {
  const now = new Date('2026-11-23T10:00:00Z').getTime();
  const past = parseFirestoreTimestamp({ toDate: () => new Date('2026-11-22T10:00:00Z') });
  const future = parseFirestoreTimestamp({ seconds: Math.floor(new Date('2026-12-01T10:00:00Z').getTime() / 1000) });

  assert.ok(past);
  assert.ok(future);
  assert.equal(isOfferExpired(past, now), true);
  assert.equal(isOfferExpired(future, now), false);
  assert.equal(isOfferExpired(null, now), false);
});

test('validateEnrollmentForm validates and trims student form and strips professional fields', () => {
  const result = validateEnrollmentForm(baseStudentForm);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.trimmed, {
    fullName: 'Aarav Sharma',
    mobile: '9876543210',
    inspiration: 'Want to build practical GenAI applications for my final year project.',
    status: 'student',
    education: 'B.Tech CSE, 3rd Year',
  });

  const payload = buildEnrollmentPayload({
    uid: 'uid-abc',
    courseId: 'free-ai-certification',
    email: 'aarav@example.com',
    trimmed: result.trimmed!,
  });

  assert.deepEqual(payload, {
    uid: 'uid-abc',
    courseId: 'free-ai-certification',
    fullName: 'Aarav Sharma',
    email: 'aarav@example.com',
    mobile: '9876543210',
    inspiration: 'Want to build practical GenAI applications for my final year project.',
    status: 'student',
    education: 'B.Tech CSE, 3rd Year',
    progressPercent: 0,
    completedModules: [],
    courseStatus: 'not_started',
  });
  assert.equal('experience' in payload, false);
  assert.equal('designation' in payload, false);
});

test('validateEnrollmentForm validates working professional form with numeric experience and strips education', () => {
  const result = validateEnrollmentForm(baseProfessionalForm);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.trimmed, {
    fullName: 'Priya Nair',
    mobile: '7890123456',
    inspiration: 'Upskilling on Generative AI and autonomous agents for work.',
    status: 'professional',
    experience: 3.5,
    designation: 'Backend Engineer',
  });

  const payload = buildEnrollmentPayload({
    uid: 'uid-pro',
    courseId: 'free-ai-certification',
    email: 'priya@example.com',
    trimmed: result.trimmed!,
  });

  assert.equal(typeof payload.experience, 'number');
  assert.equal(payload.experience, 3.5);
  assert.equal(payload.designation, 'Backend Engineer');
  assert.equal('education' in payload, false);
});

test('validateEnrollmentForm rejects invalid Indian mobile, short/long fullName, >300 char inspiration, and missing fields', () => {
  const invalid = validateEnrollmentForm({
    fullName: 'A',
    mobile: '5123456789', // does not start with 6-9
    inspiration: 'x'.repeat(301),
    status: 'professional',
    education: '',
    experience: '-2',
    designation: '   ',
    acceptTerms: false,
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.mobile);
  assert.ok(invalid.errors.inspiration);
  assert.ok(invalid.errors.experience);
  assert.ok(invalid.errors.designation);
  assert.ok(invalid.errors.acceptTerms);
});

test('validateEnrollmentForm rejects missing student education and unselected status', () => {
  const missingStatus = validateEnrollmentForm({
    ...baseStudentForm,
    status: '',
  });
  assert.equal(missingStatus.isValid, false);
  assert.ok(missingStatus.errors.status);

  const missingEducation = validateEnrollmentForm({
    ...baseStudentForm,
    education: '   ',
  });
  assert.equal(missingEducation.isValid, false);
  assert.ok(missingEducation.errors.education);
});

test('getEnrollmentFirestoreErrorMessage maps permission-denied and network errors cleanly', () => {
  const perm = getEnrollmentFirestoreErrorMessage({ code: 'permission-denied', message: 'Missing permissions' });
  assert.ok(perm.message.includes('permission'));

  const net = getEnrollmentFirestoreErrorMessage({ code: 'unavailable', message: 'Client is offline' });
  assert.ok(net.title.toLowerCase().includes('network'));
});

test('formatCourseStatusBadge returns expected labels and tones', () => {
  assert.deepEqual(formatCourseStatusBadge('not_started'), { label: 'Not started', tone: 'neutral' });
  assert.deepEqual(formatCourseStatusBadge('in_progress'), { label: 'In progress', tone: 'amber' });
  assert.deepEqual(formatCourseStatusBadge('completed'), { label: 'Completed', tone: 'emerald' });
});
