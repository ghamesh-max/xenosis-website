import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCertificatePdfFileName,
  buildLinkedInAddCertificationUrl,
  computeBestScoresByModule,
  getUnansweredQuestionNumbers,
} from './testEngine';

test('computeBestScoresByModule picks the highest score per module for the target course', () => {
  const best = computeBestScoresByModule(
    [
      { courseId: 'free-ai-certification', moduleId: 'module-1', score: 40, passed: false },
      { courseId: 'free-ai-certification', moduleId: 'module-1', score: 80, passed: true },
      { courseId: 'free-ai-certification', moduleId: 'module-1', score: 60, passed: false },
      { courseId: 'free-ai-certification', moduleId: 'module-2', score: 100, passed: true },
      { courseId: 'other-course', moduleId: 'module-1', score: 95, passed: true },
    ],
    'free-ai-certification'
  );

  assert.deepEqual(best['module-1'], {
    moduleId: 'module-1',
    bestScore: 80,
    attemptsCount: 3,
    passed: true,
  });
  assert.deepEqual(best['module-2'], {
    moduleId: 'module-2',
    bestScore: 100,
    attemptsCount: 1,
    passed: true,
  });
  assert.equal(best['module-3'], undefined);
});

test('getUnansweredQuestionNumbers flags 1-based numbers of unanswered questions', () => {
  const questions = [
    { id: 'q1', text: 'Q1', options: [{ id: 0, text: 'A' }, { id: 1, text: 'B' }] },
    { id: 'q2', text: 'Q2', options: [{ id: 0, text: 'A' }, { id: 1, text: 'B' }] },
    { id: 'q3', text: 'Q3', options: [{ id: 0, text: 'A' }, { id: 1, text: 'B' }] },
  ];

  assert.deepEqual(getUnansweredQuestionNumbers(questions, { q1: 0, q3: 1 }), [2]);
  assert.deepEqual(getUnansweredQuestionNumbers(questions, { q1: 0, q2: 1, q3: 0 }), []);
  assert.deepEqual(getUnansweredQuestionNumbers(questions, {}), [1, 2, 3]);
});

test('buildLinkedInAddCertificationUrl constructs valid LinkedIn certification parameters', () => {
  const raw = buildLinkedInAddCertificationUrl({
    courseTitle: 'AI for All: From Basics to GenAI Practice',
    organizationName: 'Xenosis IT Solutions',
    issuedAtIso: '2026-12-16T10:00:00.000Z',
    certUrl: 'https://xenosis.in/verify/XEN-AI-2026-AB3K9P',
    certId: 'XEN-AI-2026-AB3K9P',
  });

  const parsed = new URL(raw);
  assert.equal(parsed.origin + parsed.pathname, 'https://www.linkedin.com/profile/add');
  assert.equal(parsed.searchParams.get('startTask'), 'CERTIFICATION_NAME');
  assert.equal(parsed.searchParams.get('name'), 'AI for All: From Basics to GenAI Practice');
  assert.equal(parsed.searchParams.get('organizationName'), 'Xenosis IT Solutions');
  assert.equal(parsed.searchParams.get('issueYear'), '2026');
  assert.equal(parsed.searchParams.get('issueMonth'), '12');
  assert.equal(parsed.searchParams.get('certUrl'), 'https://xenosis.in/verify/XEN-AI-2026-AB3K9P');
  assert.equal(parsed.searchParams.get('certId'), 'XEN-AI-2026-AB3K9P');
});

test('buildCertificatePdfFileName sanitizes learner name cleanly', () => {
  assert.equal(
    buildCertificatePdfFileName('Ghamesh Rahangdale'),
    'Xenosis-AI-Certificate-Ghamesh-Rahangdale.pdf'
  );
  assert.equal(
    buildCertificatePdfFileName('  Aarav / Sharma!  '),
    'Xenosis-AI-Certificate-Aarav-Sharma.pdf'
  );
  assert.equal(buildCertificatePdfFileName('   '), 'Xenosis-AI-Certificate-Learner.pdf');
});
