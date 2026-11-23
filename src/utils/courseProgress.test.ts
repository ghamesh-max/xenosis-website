import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CourseModuleRecord,
  normalizeStringIdList,
  computeProgressStats,
  getMyCourseCardAction,
  computeModulesWithStatus,
  isModuleUnlocked,
  getFirstIncompleteModuleId,
  getResumeModuleId,
  getAdjacentUnlockedModules,
  parseVideoEmbed,
} from './courseProgress';

const SAMPLE_MODULES: CourseModuleRecord[] = [
  {
    id: 'mod-3',
    order: 3,
    title: 'Generative AI & LLMs',
    summary: 'How modern generative models work.',
    content: '# Module 3',
    passPercent: 70,
  },
  {
    id: 'mod-1',
    order: 1,
    title: 'Introduction to AI',
    summary: 'Foundational AI concepts.',
    content: '# Module 1',
    passPercent: 70,
  },
  {
    id: 'mod-2',
    order: 2,
    title: 'AI Across Industries',
    summary: 'Real-world applications.',
    content: '# Module 2',
    passPercent: 70,
  },
];

test('normalizeStringIdList deduplicates, trims, and ignores invalid entries', () => {
  assert.deepEqual(normalizeStringIdList(null), []);
  assert.deepEqual(normalizeStringIdList('mod-1'), []);
  assert.deepEqual(normalizeStringIdList([' mod-1 ', '', 42, 'mod-2', 'mod-1', null]), ['mod-1', 'mod-2']);
});

test('computeProgressStats calculates progress strictly from completedModules / totalModules', () => {
  const zero = computeProgressStats([], 6);
  assert.equal(zero.completedCount, 0);
  assert.equal(zero.totalCount, 6);
  assert.equal(zero.percent, 0);
  assert.equal(zero.derivedStatus, 'not_started');

  const readOnly = computeProgressStats([], 6, ['mod-1']);
  assert.equal(readOnly.percent, 0);
  assert.equal(readOnly.derivedStatus, 'in_progress');

  const partial = computeProgressStats(['mod-1', 'mod-2', 'mod-1'], 6);
  assert.equal(partial.completedCount, 2);
  assert.equal(partial.percent, 33);
  assert.equal(partial.derivedStatus, 'in_progress');

  const done = computeProgressStats(['m1', 'm2', 'm3'], 3);
  assert.equal(done.completedCount, 3);
  assert.equal(done.percent, 100);
  assert.equal(done.derivedStatus, 'completed');

  const emptyTotal = computeProgressStats(['m1'], 0);
  assert.equal(emptyTotal.percent, 0);
  assert.equal(emptyTotal.derivedStatus, 'in_progress');
});

test('getMyCourseCardAction maps progress states to exact button label, target, and badge', () => {
  assert.deepEqual(getMyCourseCardAction([], 6), {
    label: 'Start Course',
    target: 'course',
    statusLabel: 'Not started',
    statusTone: 'neutral',
  });

  assert.deepEqual(getMyCourseCardAction([], 6, ['mod-1']), {
    label: 'Continue',
    target: 'course',
    statusLabel: 'In progress',
    statusTone: 'amber',
  });

  assert.deepEqual(getMyCourseCardAction(['mod-1'], 6), {
    label: 'Continue',
    target: 'course',
    statusLabel: 'In progress',
    statusTone: 'amber',
  });

  assert.deepEqual(getMyCourseCardAction(['mod-1', 'mod-2', 'mod-3'], 3), {
    label: 'View Certificate',
    target: 'certificate',
    statusLabel: 'Completed',
    statusTone: 'emerald',
  });
});

test('computeModulesWithStatus orders by order asc and enforces sequential unlock rules', () => {
  // Fresh learner: only module 1 is available; 2 and 3 are locked
  const fresh = computeModulesWithStatus(SAMPLE_MODULES, [], []);
  assert.deepEqual(
    fresh.map((m) => ({ id: m.id, status: m.accessStatus, read: m.isRead })),
    [
      { id: 'mod-1', status: 'available', read: false },
      { id: 'mod-2', status: 'locked', read: false },
      { id: 'mod-3', status: 'locked', read: false },
    ]
  );

  // Module 1 read (not completed): module 2 must STILL remain locked
  const afterReadOnly = computeModulesWithStatus(SAMPLE_MODULES, [], ['mod-1']);
  assert.equal(afterReadOnly[0].isRead, true);
  assert.equal(afterReadOnly[0].accessStatus, 'available');
  assert.equal(afterReadOnly[1].accessStatus, 'locked');

  // Module 1 completed: module 2 unlocks, module 3 remains locked
  const afterMod1 = computeModulesWithStatus(SAMPLE_MODULES, ['mod-1'], ['mod-1']);
  assert.deepEqual(
    afterMod1.map((m) => ({ id: m.id, status: m.accessStatus })),
    [
      { id: 'mod-1', status: 'completed' },
      { id: 'mod-2', status: 'available' },
      { id: 'mod-3', status: 'locked' },
    ]
  );

  // Modules 1 & 2 completed: module 3 unlocks
  const afterMod2 = computeModulesWithStatus(SAMPLE_MODULES, ['mod-1', 'mod-2']);
  assert.equal(afterMod2[2].accessStatus, 'available');
});

test('isModuleUnlocked guards direct module URLs accurately', () => {
  assert.equal(isModuleUnlocked(SAMPLE_MODULES, 'mod-1', []), true);
  assert.equal(isModuleUnlocked(SAMPLE_MODULES, 'mod-2', []), false);
  assert.equal(isModuleUnlocked(SAMPLE_MODULES, 'mod-3', ['mod-1']), false);
  assert.equal(isModuleUnlocked(SAMPLE_MODULES, 'mod-2', ['mod-1']), true);
  assert.equal(isModuleUnlocked(SAMPLE_MODULES, 'non-existent', ['mod-1']), false);
});

test('getFirstIncompleteModuleId and getResumeModuleId resolve resume & fallback cleanly', () => {
  assert.equal(getFirstIncompleteModuleId(SAMPLE_MODULES, []), 'mod-1');
  assert.equal(getFirstIncompleteModuleId(SAMPLE_MODULES, ['mod-1']), 'mod-2');
  assert.equal(getFirstIncompleteModuleId(SAMPLE_MODULES, ['mod-1', 'mod-2', 'mod-3']), 'mod-1');
  assert.equal(getFirstIncompleteModuleId([], []), null);

  // Resumes at lastModuleId when unlocked & incomplete
  assert.equal(getResumeModuleId(SAMPLE_MODULES, ['mod-1'], 'mod-2'), 'mod-2');
  // If lastModuleId was already completed (e.g. backend graded mod-1), advances to first incomplete (mod-2)
  assert.equal(getResumeModuleId(SAMPLE_MODULES, ['mod-1'], 'mod-1'), 'mod-2');
  // If lastModuleId points to a locked module, falls back safely to unlocked incomplete module
  assert.equal(getResumeModuleId(SAMPLE_MODULES, [], 'mod-3'), 'mod-1');
  // If all modules completed, honors lastModuleId for review
  assert.equal(getResumeModuleId(SAMPLE_MODULES, ['mod-1', 'mod-2', 'mod-3'], 'mod-3'), 'mod-3');
});

test('getAdjacentUnlockedModules returns previous/next only when unlocked', () => {
  const onMod1Fresh = getAdjacentUnlockedModules(SAMPLE_MODULES, 'mod-1', []);
  assert.equal(onMod1Fresh.prevModule, null);
  assert.equal(onMod1Fresh.nextModule, null);
  assert.equal(onMod1Fresh.nextIsLocked, true);

  const onMod1Done = getAdjacentUnlockedModules(SAMPLE_MODULES, 'mod-1', ['mod-1']);
  assert.equal(onMod1Done.prevModule, null);
  assert.equal(onMod1Done.nextModule?.id, 'mod-2');
  assert.equal(onMod1Done.nextIsLocked, false);

  const onMod2 = getAdjacentUnlockedModules(SAMPLE_MODULES, 'mod-2', ['mod-1']);
  assert.equal(onMod2.prevModule?.id, 'mod-1');
  assert.equal(onMod2.nextModule, null);
  assert.equal(onMod2.nextIsLocked, true);
});

test('parseVideoEmbed supports YouTube, Vimeo, direct MP4/WebM and rejects unsafe URLs', () => {
  assert.deepEqual(parseVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    kind: 'iframe',
    src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    provider: 'youtube',
  });
  assert.deepEqual(parseVideoEmbed('https://youtu.be/dQw4w9WgXcQ'), {
    kind: 'iframe',
    src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    provider: 'youtube',
  });
  assert.deepEqual(parseVideoEmbed('https://vimeo.com/123456789'), {
    kind: 'iframe',
    src: 'https://player.vimeo.com/video/123456789',
    provider: 'vimeo',
  });
  assert.deepEqual(parseVideoEmbed('https://cdn.xenosis.in/lessons/intro.mp4'), {
    kind: 'video',
    src: 'https://cdn.xenosis.in/lessons/intro.mp4',
    provider: 'direct',
  });

  // Unsafe or unsupported URLs must return null
  assert.equal(parseVideoEmbed('javascript:alert(1)'), null);
  assert.equal(parseVideoEmbed('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(parseVideoEmbed('not a url'), null);
  assert.equal(parseVideoEmbed(''), null);
});
