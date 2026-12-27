import {
  PYTHON_MODULES,
  PYTHON_PRACTICE_PROBLEMS,
  type PracticeProblem,
} from '../data/pythonCourseData';

export interface PythonLocalProgress {
  notesReviewed: Set<string>;
  completedExercises: Set<string>;
}

function getStorageKey(uid: string | null | undefined, kind: 'notes' | 'exercises'): string {
  const safeUid = uid && uid.trim() ? uid.trim() : 'anon';
  return `xenosis_python_${kind}_${safeUid}_v1`;
}

export function loadPythonLocalProgress(uid: string | null | undefined): PythonLocalProgress {
  if (typeof window === 'undefined') {
    return {
      notesReviewed: new Set(),
      completedExercises: new Set(),
    };
  }

  const readSet = (key: string): Set<string> => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((item): item is string => typeof item === 'string'));
      }
    } catch {
      // Ignore storage read errors
    }
    return new Set();
  };

  return {
    notesReviewed: readSet(getStorageKey(uid, 'notes')),
    completedExercises: readSet(getStorageKey(uid, 'exercises')),
  };
}

export function savePythonNotesReviewed(uid: string | null | undefined, ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(uid, 'notes'), JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage write errors
  }
}

export function savePythonCompletedExercises(uid: string | null | undefined, ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(uid, 'exercises'), JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage write errors
  }
}

export function getPracticeProblemsForModule(moduleId: string): PracticeProblem[] {
  return PYTHON_PRACTICE_PROBLEMS.filter((p) => p.moduleId === moduleId);
}

export interface ModuleCompletionReadiness {
  notesDone: boolean;
  exercisesDoneCount: number;
  exercisesTotalCount: number;
  allExercisesDone: boolean;
  canMarkModuleDone: boolean;
}

export function getModuleCompletionReadiness(
  moduleId: string,
  notesReviewed: ReadonlySet<string>,
  completedExercises: ReadonlySet<string>
): ModuleCompletionReadiness {
  const problems = getPracticeProblemsForModule(moduleId);
  const exercisesTotalCount = problems.length;
  const exercisesDoneCount = problems.filter((p) => completedExercises.has(p.id)).length;
  const notesDone = notesReviewed.has(moduleId);
  const allExercisesDone = exercisesTotalCount === 0 || exercisesDoneCount >= exercisesTotalCount;

  return {
    notesDone,
    exercisesDoneCount,
    exercisesTotalCount,
    allExercisesDone,
    canMarkModuleDone: notesDone && allExercisesDone,
  };
}

export function areAllPythonModulesCompleted(readModules: readonly string[]): boolean {
  if (PYTHON_MODULES.length === 0) return false;
  const readSet = new Set(readModules);
  return PYTHON_MODULES.every((m) => readSet.has(m.id));
}

/**
 * Generates a deterministic, human-readable certificate ID for a completed Python learner.
 */
export function buildPythonCertificateId(uid: string): string {
  const input = `xenosis-python-cert:${uid}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = ((h1 >>> 0) % 0xffff).toString(16).toUpperCase().padStart(4, '0');
  const partB = ((h2 >>> 0) % 0xffff).toString(16).toUpperCase().padStart(4, '0');
  return `XEN-PY-${partA}-${partB}`;
}
