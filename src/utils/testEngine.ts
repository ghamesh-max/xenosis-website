export interface PublicQuestionOption {
  id: number;
  text: string;
}

export interface PublicTestQuestion {
  id: string;
  text: string;
  options: PublicQuestionOption[];
}

export interface GetTestQuestionsResponse {
  courseId: string;
  moduleId: string;
  moduleTitle: string;
  passPercent: number;
  questions: PublicTestQuestion[];
}

export interface QuestionReviewItem {
  questionId: string;
  selectedId: number | null;
  correctId: number;
  isCorrect: boolean;
  explanation: string;
}

export interface SubmitTestResponse {
  score: number;
  passed: boolean;
  correctCount: number;
  total: number;
  passPercent: number;
  nextModuleId: string | null;
  courseCompleted: boolean;
  review: QuestionReviewItem[];
}

export interface ModuleAttemptSummary {
  moduleId: string;
  bestScore: number;
  attemptsCount: number;
  passed: boolean;
}

export interface RawAttemptRecord {
  courseId?: unknown;
  moduleId?: unknown;
  score?: unknown;
  passed?: unknown;
}

/**
 * Aggregates a learner's Firestore attempt documents into the best score per module
 * for a given course.
 */
export function computeBestScoresByModule(
  attempts: readonly RawAttemptRecord[],
  courseId: string
): Record<string, ModuleAttemptSummary> {
  const result: Record<string, ModuleAttemptSummary> = {};

  for (const item of attempts) {
    if (item.courseId !== courseId) continue;
    if (typeof item.moduleId !== 'string' || !item.moduleId.trim()) continue;
    if (typeof item.score !== 'number' || !Number.isFinite(item.score)) continue;

    const modId = item.moduleId.trim();
    const score = Math.max(0, Math.min(100, Math.round(item.score)));
    const passed = item.passed === true;

    const existing = result[modId];
    if (!existing) {
      result[modId] = {
        moduleId: modId,
        bestScore: score,
        attemptsCount: 1,
        passed,
      };
    } else {
      result[modId] = {
        moduleId: modId,
        bestScore: Math.max(existing.bestScore, score),
        attemptsCount: existing.attemptsCount + 1,
        passed: existing.passed || passed,
      };
    }
  }

  return result;
}

/**
 * Returns question indices (0-based) that have not been answered yet.
 */
export function getUnansweredQuestionNumbers(
  questions: readonly PublicTestQuestion[],
  answers: Readonly<Record<string, number>>
): number[] {
  const missing: number[] = [];
  questions.forEach((q, idx) => {
    if (typeof answers[q.id] !== 'number') {
      missing.push(idx + 1);
    }
  });
  return missing;
}

/**
 * Builds the LinkedIn "Add to profile" certification URL with prefilled parameters.
 */
export function buildLinkedInAddCertificationUrl(params: {
  courseTitle: string;
  organizationName: string;
  issuedAtIso: string;
  certUrl: string;
  certId: string;
}): string {
  const issuedDate = new Date(params.issuedAtIso);
  const validDate = Number.isNaN(issuedDate.getTime()) ? new Date() : issuedDate;

  const url = new URL('https://www.linkedin.com/profile/add');
  url.searchParams.set('startTask', 'CERTIFICATION_NAME');
  url.searchParams.set('name', params.courseTitle);
  url.searchParams.set('organizationName', params.organizationName);
  url.searchParams.set('issueYear', String(validDate.getFullYear()));
  url.searchParams.set('issueMonth', String(validDate.getMonth() + 1));
  url.searchParams.set('certUrl', params.certUrl);
  url.searchParams.set('certId', params.certId);
  return url.toString();
}

/**
 * Sanitizes a learner name for use inside the PDF file name.
 */
export function buildCertificatePdfFileName(
  fullName: string,
  prefix: string = 'Xenosis-AI-Certificate'
): string {
  const cleaned = fullName
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]+/g, '')
    .replace(/\s+/g, '-');
  const safeName = cleaned || 'Learner';
  return `${prefix}-${safeName}.pdf`;
}
