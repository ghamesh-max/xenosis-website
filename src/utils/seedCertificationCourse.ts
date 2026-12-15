import {
  DEFAULT_CERTIFICATION_COURSE,
  DEFAULT_STARTER_MODULES,
  FREE_AI_CERT_COURSE_ID,
} from '../data/certificationData';

export const COURSE_ADMIN_EMAIL = 'ghameshrahangdale83@gmail.com';
export const DEFAULT_OFFER_DURATION_DAYS = 14;

export interface DefaultCourseSeedFields {
  slug: string;
  title: string;
  description: string;
  price: number;
  offerPrice: number;
  status: 'published';
  totalModules: number;
  estimatedHours: number;
  offerEndsAtDate: Date;
}

export interface StarterModuleSeedDoc {
  id: string;
  data: {
    order: number;
    title: string;
    summary: string;
    content: string;
    passPercent: number;
  };
}

/**
 * Checks whether the given email matches the authorized Xenosis course admin.
 */
export function isCourseAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === COURSE_ADMIN_EMAIL;
}

/**
 * Builds the canonical seed payload for `courses/free-ai-certification`.
 */
export function buildDefaultCourseSeedData(
  offerDaysFromNow: number = DEFAULT_OFFER_DURATION_DAYS,
  nowMs: number = Date.now()
): DefaultCourseSeedFields {
  const safeDays = Number.isFinite(offerDaysFromNow) && offerDaysFromNow > 0
    ? offerDaysFromNow
    : DEFAULT_OFFER_DURATION_DAYS;

  return {
    slug: FREE_AI_CERT_COURSE_ID,
    title: DEFAULT_CERTIFICATION_COURSE.title,
    description: DEFAULT_CERTIFICATION_COURSE.subtitle,
    price: DEFAULT_CERTIFICATION_COURSE.price,
    offerPrice: DEFAULT_CERTIFICATION_COURSE.offerPrice,
    status: 'published',
    totalModules: DEFAULT_STARTER_MODULES.length,
    estimatedHours: DEFAULT_CERTIFICATION_COURSE.estimatedHours,
    offerEndsAtDate: new Date(nowMs + safeDays * 24 * 60 * 60 * 1000),
  };
}

/**
 * Builds the ordered starter module documents for `courses/free-ai-certification/modules`.
 */
export function buildStarterModuleSeedDocs(): StarterModuleSeedDoc[] {
  return DEFAULT_STARTER_MODULES.map((mod) => ({
    id: mod.id,
    data: {
      order: mod.order,
      title: mod.title,
      summary: mod.summary,
      content: mod.content,
      passPercent: mod.passPercent,
    },
  }));
}
