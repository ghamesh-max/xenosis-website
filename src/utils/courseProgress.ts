/**
 * Pure Phase 3 course progress, sequential module unlock, resume, and video embed helpers.
 * Progress is strictly computed on the client from completedModules.length / totalModules.
 */

import { CourseProgressStatus } from './enrollment';

export type ModuleAccessStatus = 'locked' | 'available' | 'completed';

export interface CourseModuleRecord {
  id: string;
  order: number;
  title: string;
  summary: string;
  content: string;
  videoUrl?: string;
  passPercent: number;
}

export interface ModuleWithStatus extends CourseModuleRecord {
  accessStatus: ModuleAccessStatus;
  isRead: boolean;
}

export interface CourseProgressStats {
  completedCount: number;
  totalCount: number;
  percent: number;
  derivedStatus: CourseProgressStatus;
}

export interface MyCourseCardAction {
  label: 'Start Course' | 'Continue' | 'View Certificate';
  target: 'course' | 'certificate';
  statusLabel: 'Not started' | 'In progress' | 'Completed';
  statusTone: 'neutral' | 'amber' | 'emerald';
}

export interface ParsedVideoEmbed {
  kind: 'iframe' | 'video';
  src: string;
  provider: 'youtube' | 'vimeo' | 'direct';
}

/**
 * Safely normalizes an unknown Firestore string array into unique, non-empty module IDs.
 */
export function normalizeStringIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        result.push(trimmed);
      }
    }
  }
  return result;
}

/**
 * Computes client-side progress percentage strictly from completedModules.length / totalModules.
 */
export function computeProgressStats(
  completedModules: readonly string[],
  totalModules: number,
  readModules: readonly string[] = []
): CourseProgressStats {
  const uniqueCompleted = new Set(completedModules.filter((id) => typeof id === 'string' && id.trim().length > 0));
  const safeTotal = Number.isFinite(totalModules) && totalModules > 0 ? Math.floor(totalModules) : 0;
  const completedCount = safeTotal > 0 ? Math.min(uniqueCompleted.size, safeTotal) : uniqueCompleted.size;
  const percent = safeTotal > 0 ? Math.round((completedCount / safeTotal) * 100) : 0;

  let derivedStatus: CourseProgressStatus = 'not_started';
  if (safeTotal > 0 && completedCount >= safeTotal) {
    derivedStatus = 'completed';
  } else if (completedCount > 0 || readModules.length > 0) {
    derivedStatus = 'in_progress';
  }

  return {
    completedCount,
    totalCount: safeTotal,
    percent,
    derivedStatus,
  };
}

/**
 * Computes My Courses card status badge & CTA label from client-side progress.
 */
export function getMyCourseCardAction(
  completedModules: readonly string[],
  totalModules: number,
  readModules: readonly string[] = []
): MyCourseCardAction {
  const stats = computeProgressStats(completedModules, totalModules, readModules);

  if (stats.derivedStatus === 'completed') {
    return {
      label: 'View Certificate',
      target: 'certificate',
      statusLabel: 'Completed',
      statusTone: 'emerald',
    };
  }

  if (stats.derivedStatus === 'in_progress') {
    return {
      label: 'Continue',
      target: 'course',
      statusLabel: 'In progress',
      statusTone: 'amber',
    };
  }

  return {
    label: 'Start Course',
    target: 'course',
    statusLabel: 'Not started',
    statusTone: 'neutral',
  };
}

/**
 * Orders modules ascending by `order` and computes sequential unlock status:
 * - Module 1 (index 0) is always unlocked.
 * - Module N (index i > 0) is unlocked ONLY when module N-1's ID is in `completedModules`.
 */
export function computeModulesWithStatus(
  modules: readonly CourseModuleRecord[],
  completedModules: readonly string[],
  readModules: readonly string[] = []
): ModuleWithStatus[] {
  const sorted = [...modules].sort((a, b) => a.order - b.order);
  const completedSet = new Set(completedModules);
  const readSet = new Set(readModules);

  return sorted.map((mod, index) => {
    const isCompleted = completedSet.has(mod.id);
    const isUnlocked = index === 0 || completedSet.has(sorted[index - 1].id);
    const accessStatus: ModuleAccessStatus = isCompleted
      ? 'completed'
      : isUnlocked
        ? 'available'
        : 'locked';

    return {
      ...mod,
      accessStatus,
      isRead: readSet.has(mod.id),
    };
  });
}

/**
 * Checks whether a specific module ID is unlocked for the learner.
 */
export function isModuleUnlocked(
  modules: readonly CourseModuleRecord[],
  moduleId: string,
  completedModules: readonly string[]
): boolean {
  const withStatus = computeModulesWithStatus(modules, completedModules);
  const found = withStatus.find((m) => m.id === moduleId);
  return Boolean(found && found.accessStatus !== 'locked');
}

/**
 * Returns the first module (in order) that is NOT completed and IS unlocked.
 * If all modules are completed, returns the first module so the learner can review.
 */
export function getFirstIncompleteModuleId(
  modules: readonly CourseModuleRecord[],
  completedModules: readonly string[]
): string | null {
  const withStatus = computeModulesWithStatus(modules, completedModules);
  if (withStatus.length === 0) return null;

  const firstIncomplete = withStatus.find((m) => m.accessStatus === 'available');
  if (firstIncomplete) return firstIncomplete.id;

  return withStatus[0].id;
}

/**
 * Resolves the best module to open on resume:
 * - If `lastModuleId` points to an unlocked, incomplete module, resume there.
 * - If all modules are completed and `lastModuleId` exists, open `lastModuleId`.
 * - Otherwise, open the first incomplete unlocked module.
 */
export function getResumeModuleId(
  modules: readonly CourseModuleRecord[],
  completedModules: readonly string[],
  lastModuleId?: string | null
): string | null {
  const withStatus = computeModulesWithStatus(modules, completedModules);
  if (withStatus.length === 0) return null;

  const trimmedLast = typeof lastModuleId === 'string' ? lastModuleId.trim() : '';
  const allCompleted = withStatus.every((m) => m.accessStatus === 'completed');

  if (trimmedLast) {
    const lastEntry = withStatus.find((m) => m.id === trimmedLast);
    if (lastEntry && lastEntry.accessStatus !== 'locked') {
      if (lastEntry.accessStatus === 'available' || allCompleted) {
        return lastEntry.id;
      }
    }
  }

  return getFirstIncompleteModuleId(withStatus, completedModules);
}

/**
 * Computes adjacent Previous and Next unlocked modules relative to `currentModuleId`.
 */
export function getAdjacentUnlockedModules(
  modules: readonly CourseModuleRecord[],
  currentModuleId: string,
  completedModules: readonly string[]
): {
  prevModule: ModuleWithStatus | null;
  nextModule: ModuleWithStatus | null;
  nextIsLocked: boolean;
} {
  const withStatus = computeModulesWithStatus(modules, completedModules);
  const currentIndex = withStatus.findIndex((m) => m.id === currentModuleId);

  if (currentIndex === -1) {
    return { prevModule: null, nextModule: null, nextIsLocked: false };
  }

  const prevCandidate = currentIndex > 0 ? withStatus[currentIndex - 1] : null;
  const nextCandidate = currentIndex < withStatus.length - 1 ? withStatus[currentIndex + 1] : null;

  return {
    prevModule: prevCandidate && prevCandidate.accessStatus !== 'locked' ? prevCandidate : null,
    nextModule: nextCandidate && nextCandidate.accessStatus !== 'locked' ? nextCandidate : null,
    nextIsLocked: Boolean(nextCandidate && nextCandidate.accessStatus === 'locked'),
  };
}

/**
 * Safely parses an optional module videoUrl into an embeddable YouTube/Vimeo iframe
 * or direct HTML5 video source. Rejects unsafe protocols.
 */
export function parseVideoEmbed(rawUrl?: string | null): ParsedVideoEmbed | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube standard watch URL, shorts, or embed
  if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      return {
        kind: 'iframe',
        src: `https://www.youtube-nocookie.com/embed/${vParam}`,
        provider: 'youtube',
      };
    }
    const embedMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,20})/);
    if (embedMatch) {
      return {
        kind: 'iframe',
        src: `https://www.youtube-nocookie.com/embed/${embedMatch[1]}`,
        provider: 'youtube',
      };
    }
  }

  // YouTube short link youtu.be/{id}
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
      return {
        kind: 'iframe',
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        provider: 'youtube',
      };
    }
  }

  // Vimeo link vimeo.com/{id} or player.vimeo.com/video/{id}
  if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
    const vimeoMatch = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
    if (vimeoMatch) {
      return {
        kind: 'iframe',
        src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
        provider: 'vimeo',
      };
    }
  }

  // Direct HTML5 video files
  if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
    return {
      kind: 'video',
      src: parsed.toString(),
      provider: 'direct',
    };
  }

  return null;
}
