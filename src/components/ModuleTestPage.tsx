import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HelpCircle,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { db, OperationType, buildFirestoreErrorInfo } from '../lib/firebase';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { ApiClientError, callAuthenticatedApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ROUTE_PATHS,
  getCertificatePath,
  getCoursePath,
  getModulePath,
} from '../utils/router';
import {
  DEFAULT_CERTIFICATION_COURSE,
  FREE_AI_CERT_COURSE_ID,
} from '../data/certificationData';
import {
  CourseModuleRecord,
  isModuleUnlocked,
  normalizeStringIdList,
} from '../utils/courseProgress';
import {
  GetTestQuestionsResponse,
  PublicTestQuestion,
  SubmitTestResponse,
  getUnansweredQuestionNumbers,
} from '../utils/testEngine';
import { trackEvent } from '../utils/analytics';

interface ModuleTestPageProps {
  courseId: string;
  moduleId: string;
  onNavigate: (to: string) => void;
}

type TestPhase = 'loading' | 'intro' | 'active' | 'review' | 'result' | 'error' | 'empty';

export const ModuleTestPage: React.FC<ModuleTestPageProps> = ({
  courseId,
  moduleId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const redirectKeyRef = useRef<string>('');

  const [phase, setPhase] = useState<TestPhase>('loading');
  const [errorTitle, setErrorTitle] = useState<string>('Could not load test');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [courseTitle, setCourseTitle] = useState<string>('');
  const [moduleTitle, setModuleTitle] = useState<string>('');
  const [passPercent, setPassPercent] = useState<number>(70);
  const [questions, setQuestions] = useState<PublicTestQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [result, setResult] = useState<SubmitTestResponse | null>(null);
  const [leaveConfirmTarget, setLeaveConfirmTarget] = useState<string | null>(null);

  const isMidTest = phase === 'active' || phase === 'review';

  // Warn before browser refresh / tab close mid-test
  useEffect(() => {
    if (!isMidTest) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isMidTest]);

  const loadTestSession = useCallback(
    async (startImmediately: boolean = false) => {
      if (!user) return;
      setPhase('loading');
      setErrorMessage('');
      setResult(null);
      setAnswers({});
      setCurrentIdx(0);

      const enrollmentPath = `enrollments?uid=${user.uid}&courseId=${courseId}`;

      try {
        const [enrollmentSnap, courseSnap, modSnap] = await Promise.all([
          findUserCourseEnrollment(user.uid, courseId),
          getDoc(doc(db, 'courses', courseId)),
          getDocs(
            query(collection(db, 'courses', courseId, 'modules'), orderBy('order', 'asc'))
          ),
        ]);

        if (!enrollmentSnap) {
          const key = `not-enrolled:${courseId}`;
          if (redirectKeyRef.current !== key) {
            redirectKeyRef.current = key;
            showToast({
              type: 'info',
              title: 'Enrollment required',
              message: 'Enroll in the course to access module assessments.',
            });
            onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATE);
          }
          return;
        }

        const eData = enrollmentSnap.data();
        const completedModules = normalizeStringIdList(eData.completedModules);
        const readModules = normalizeStringIdList(eData.readModules);

        const loadedModules: CourseModuleRecord[] = modSnap.docs.map((docItem, idx) => {
          const m = docItem.data();
          return {
            id: docItem.id,
            order: typeof m.order === 'number' && Number.isFinite(m.order) ? m.order : idx + 1,
            title:
              typeof m.title === 'string' && m.title.trim()
                ? m.title.trim()
                : `Module ${idx + 1}`,
            summary: typeof m.summary === 'string' ? m.summary : '',
            content: typeof m.content === 'string' ? m.content : '',
            passPercent:
              typeof m.passPercent === 'number' && Number.isFinite(m.passPercent)
                ? m.passPercent
                : 70,
          };
        });

        const targetModule = loadedModules.find((m) => m.id === moduleId);
        if (!targetModule) {
          setErrorTitle('Module not found');
          setErrorMessage('We could not find this module in the course catalog.');
          setPhase('error');
          return;
        }

        // Guard 1: module must be unlocked
        if (!isModuleUnlocked(loadedModules, moduleId, completedModules)) {
          const key = `locked:${courseId}:${moduleId}`;
          if (redirectKeyRef.current !== key) {
            redirectKeyRef.current = key;
            showToast({
              type: 'info',
              title: 'Module locked',
              message: 'Complete the previous module first to unlock this module.',
            });
            onNavigate(getCoursePath(courseId));
          }
          return;
        }

        // Guard 2: module must be marked as read before taking the test
        if (!readModules.includes(moduleId)) {
          const key = `unread:${courseId}:${moduleId}`;
          if (redirectKeyRef.current !== key) {
            redirectKeyRef.current = key;
            showToast({
              type: 'info',
              title: 'Read the module first',
              message: 'Finish reading the lesson and click "Mark as read & Take Test" to unlock this quiz.',
            });
            onNavigate(getModulePath(courseId, moduleId));
          }
          return;
        }

        const cData = courseSnap.exists() ? courseSnap.data() : null;
        setCourseTitle(
          cData && typeof cData.title === 'string' && cData.title.trim()
            ? cData.title.trim()
            : courseId === FREE_AI_CERT_COURSE_ID
              ? DEFAULT_CERTIFICATION_COURSE.title
              : courseId
        );

        const apiData = await callAuthenticatedApi<GetTestQuestionsResponse>(
          '/api/get-test-questions',
          { courseId, moduleId }
        );

        setModuleTitle(apiData.moduleTitle || targetModule.title);
        setPassPercent(
          typeof apiData.passPercent === 'number' ? apiData.passPercent : targetModule.passPercent
        );
        const fetchedQuestions = Array.isArray(apiData.questions) ? apiData.questions : [];
        setQuestions(fetchedQuestions);

        if (fetchedQuestions.length === 0) {
          setPhase('empty');
          return;
        }

        setPhase(startImmediately ? 'active' : 'intro');
      } catch (error) {
        if (error instanceof ApiClientError) {
          if (error.status === 403) {
            showToast({
              type: 'info',
              title: error.title,
              message: error.message,
            });
            onNavigate(getModulePath(courseId, moduleId));
            return;
          }
          setErrorTitle(error.title);
          setErrorMessage(error.message);
          setPhase('error');
          return;
        }

        console.error(
          'Firestore Error: ',
          JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, enrollmentPath))
        );
        setErrorTitle('Could not load test');
        setErrorMessage('Please check your connection and try again.');
        setPhase('error');
      }
    },
    [user, courseId, moduleId, onNavigate, showToast]
  );

  useEffect(() => {
    redirectKeyRef.current = '';
    void loadTestSession(false);
  }, [loadTestSession]);

  const handleRequestLeave = (targetPath: string) => {
    if (isMidTest) {
      setLeaveConfirmTarget(targetPath);
    } else {
      onNavigate(targetPath);
    }
  };

  const handleSelectOption = (questionId: string, optionId: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmitTest = async () => {
    if (submitting || questions.length === 0) return;
    setSubmitting(true);

    try {
      const response = await callAuthenticatedApi<SubmitTestResponse>('/api/submit-test', {
        courseId,
        moduleId,
        answers,
      });

      setResult(response);
      setPhase('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (response.passed) {
        trackEvent('test_pass', {
          courseId,
          moduleId,
          score: response.score,
          courseCompleted: response.courseCompleted,
        });
        trackEvent('module_complete', {
          courseId,
          moduleId,
        });
        showToast({
          type: 'success',
          title: response.courseCompleted ? 'Course completed!' : 'Module passed!',
          message: `You scored ${response.score}% (${response.correctCount}/${response.total}).`,
        });
      } else {
        showToast({
          type: 'info',
          title: 'Almost there',
          message: `You scored ${response.score}%. You need ${response.passPercent}% to pass.`,
        });
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        showToast({
          type: 'error',
          title: error.title,
          message: error.message,
        });
      } else {
        showToast({
          type: 'error',
          title: 'Submission failed',
          message: 'Could not grade your test right now. Please try again.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const coursePath = getCoursePath(courseId);
  const modulePath = getModulePath(courseId, moduleId);
  const currentQuestion = questions[currentIdx] || null;
  const answeredCount = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const unansweredNumbers = getUnansweredQuestionNumbers(questions, answers);

  return (
    <section className="min-h-[80vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleRequestLeave(modulePath)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Module</span>
          </button>

          {courseTitle && (
            <span className="text-xs text-neutral-400 truncate max-w-[16rem] sm:max-w-sm">
              {courseTitle}
            </span>
          )}
        </div>

        {/* Loading Skeleton */}
        {phase === 'loading' && (
          <div
            className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 space-y-5"
            role="status"
            aria-label="Loading module test"
          >
            <div className="h-4 w-32 rounded bg-[#1f2330] animate-pulse" />
            <div className="h-8 w-3/4 rounded bg-[#1f2330] animate-pulse" />
            <div className="h-20 w-full rounded-xl bg-[#101218] animate-pulse" />
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-[#1a1d27] animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {phase === 'error' && (
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-8 text-center space-y-5"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-white">{errorTitle}</h1>
              <p className="text-sm text-neutral-300 leading-relaxed max-w-md mx-auto">
                {errorMessage}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void loadTestSession(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(modulePath)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                <span>Back to Module</span>
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {phase === 'empty' && (
          <div className="bg-[#14161e] border border-dashed border-[#2c3142] rounded-2xl p-8 sm:p-10 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1a1d27] border border-[#2b3040] flex items-center justify-center text-[#ea1d24]">
              <HelpCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-white">No questions published yet</h1>
              <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
                Questions for <strong className="text-white">{moduleTitle}</strong> have not been seeded yet.
                Run the question seed script or check back soon.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(modulePath)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Module</span>
            </button>
          </div>
        )}

        {/* Intro Screen */}
        {phase === 'intro' && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-10 shadow-2xl space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24] shrink-0">
                <ClipboardCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                  Module Assessment
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {moduleTitle}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#101218] border border-[#232733] rounded-xl p-4">
                <p className="text-xs text-neutral-400">Questions</p>
                <p className="text-xl font-bold font-mono text-white mt-0.5">{questions.length}</p>
              </div>
              <div className="bg-[#101218] border border-[#232733] rounded-xl p-4">
                <p className="text-xs text-neutral-400">Pass Mark</p>
                <p className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{passPercent}%</p>
              </div>
              <div className="bg-[#101218] border border-[#232733] rounded-xl p-4">
                <p className="text-xs text-neutral-400">Retries</p>
                <p className="text-xl font-bold text-white mt-0.5">Unlimited</p>
              </div>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 bg-[#101218] border border-[#232733] rounded-xl p-4 sm:p-5">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Self-paced with no countdown timer — answer one question at a time.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                <span>You can review and change any answer before submitting.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#ea1d24] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Scoring {passPercent}% or higher automatically unlocks the next stage.</span>
              </li>
            </ul>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPhase('active')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
              >
                <span>Start Test</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(modulePath)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-neutral-300 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Review Lesson First</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Question-by-Question Screen */}
        {phase === 'active' && currentQuestion && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Progress Header */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[#ea1d24] uppercase tracking-wider">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="text-neutral-400 font-mono">
                  {answeredCount}/{questions.length} answered
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full bg-[#1e222e] overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(((currentIdx + 1) / questions.length) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Test question progress"
              >
                <div
                  className="h-full bg-[#ea1d24] rounded-full transition-all duration-300"
                  style={{ width: `${Math.round(((currentIdx + 1) / questions.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-4">
              <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {currentQuestion.text}
              </h1>

              {/* Radio Options */}
              <fieldset className="space-y-2.5" aria-label={`Options for question ${currentIdx + 1}`}>
                <legend className="sr-only">{currentQuestion.text}</legend>
                {currentQuestion.options.map((opt) => {
                  const isSelected = answers[currentQuestion.id] === opt.id;
                  const inputId = `q-${currentQuestion.id}-opt-${opt.id}`;

                  return (
                    <label
                      key={opt.id}
                      htmlFor={inputId}
                      className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#1e1418] border-[#ea1d24] text-white shadow-sm'
                          : 'bg-[#101218] border-[#242836] hover:border-[#394056] text-neutral-200 hover:text-white'
                      }`}
                    >
                      <input
                        id={inputId}
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={opt.id}
                        checked={isSelected}
                        onChange={() => handleSelectOption(currentQuestion.id, opt.id)}
                        className="mt-1 h-4 w-4 accent-[#ea1d24] shrink-0 cursor-pointer"
                      />
                      <span className="text-sm sm:text-base leading-relaxed">{opt.text}</span>
                    </label>
                  );
                })}
              </fieldset>
            </div>

            {/* Pagination Footer */}
            <div className="pt-4 border-t border-[#232733] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] disabled:opacity-45 disabled:cursor-not-allowed border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
                {currentIdx < questions.length - 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPhase('review')}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-neutral-300 hover:text-white bg-[#101218] hover:bg-[#1a1d27] border border-[#262a37] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Review Answers</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPhase('review')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Review &amp; Submit</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Review Before Submit Screen */}
        {phase === 'review' && (
          <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#ea1d24]">
                Final Check
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Review your answers
              </h1>
              <p className="text-sm text-neutral-400">
                {answeredCount} of {questions.length} questions answered. Pass mark: {passPercent}%.
              </p>
            </div>

            {unansweredNumbers.length > 0 && (
              <div
                role="status"
                className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3 text-xs sm:text-sm text-amber-200"
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-amber-300">
                    {unansweredNumbers.length}{' '}
                    {unansweredNumbers.length === 1 ? 'question is' : 'questions are'} unanswered
                  </p>
                  <p className="text-amber-200/85 mt-0.5">
                    Question {unansweredNumbers.join(', ')} — unanswered questions count as wrong. Tap any
                    question below to answer it before submitting.
                  </p>
                </div>
              </div>
            )}

            <ol className="space-y-2.5">
              {questions.map((q, idx) => {
                const selectedOptId = answers[q.id];
                const isAnswered = typeof selectedOptId === 'number';
                const selectedOpt = isAnswered
                  ? q.options.find((o) => o.id === selectedOptId)
                  : undefined;

                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentIdx(idx);
                        setPhase('active');
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                        isAnswered
                          ? 'bg-[#101218] border-[#262a37] hover:border-[#3c4358]'
                          : 'bg-amber-500/5 border-amber-500/40 hover:border-amber-400'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-neutral-400">
                            Question {idx + 1}
                          </span>
                          {isAnswered ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-medium text-emerald-300">
                              Answered
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-[11px] font-semibold text-amber-300">
                              Unanswered
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-white line-clamp-2">{q.text}</p>
                        {selectedOpt && (
                          <p className="text-xs text-neutral-400 truncate">
                            Selected: {selectedOpt.text}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-[#ea1d24] shrink-0 mt-1">
                        {isAnswered ? 'Edit' : 'Answer'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="pt-4 border-t border-[#232733] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPhase('active')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Questions</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitTest()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Grading test…</span>
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Submit Test</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Result Screen */}
        {phase === 'result' && result && (
          <div className="space-y-6">
            {/* Course Completed Celebration Banner */}
            {result.courseCompleted && (
              <div className="bg-[linear-gradient(135deg,rgba(16,185,129,0.18)_0%,rgba(20,22,30,0.98)_55%,rgba(234,29,36,0.16)_100%)] border border-emerald-500/45 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/45 flex items-center justify-center text-emerald-300 shrink-0">
                      <Sparkles className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Course Completed
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Congratulations! All modules passed.
                      </h2>
                      <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                        Your verified Xenosis IT Solutions completion certificate is unlocked and ready to generate.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(getCertificatePath(courseId))}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-md subtle-lift cursor-pointer"
                  >
                    <Award className="w-4 h-4" aria-hidden="true" />
                    <span>Get Your Certificate</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Score Summary Card */}
            <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#232733]">
                <div className="space-y-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold border ${
                      result.passed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-[#ea1d24]/15 border-[#ea1d24]/40 text-[#ff7b80]'
                    }`}
                  >
                    {result.passed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Passed</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Not passed yet</span>
                      </>
                    )}
                  </span>

                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {result.passed ? 'Great work!' : 'Review the explanations and retry'}
                  </h1>
                  <p className="text-sm text-neutral-400">
                    {moduleTitle} · {result.correctCount} of {result.total} correct (Pass mark:{' '}
                    {result.passPercent}%)
                  </p>
                </div>

                <div className="bg-[#101218] border border-[#262a37] rounded-xl px-5 py-4 text-center shrink-0">
                  <p className="text-[11px] uppercase tracking-wider text-neutral-400">Your Score</p>
                  <p
                    className={`text-3xl sm:text-4xl font-bold font-mono mt-0.5 ${
                      result.passed ? 'text-emerald-400' : 'text-[#ea1d24]'
                    }`}
                  >
                    {result.score}%
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {result.passed && result.nextModuleId && (
                  <button
                    type="button"
                    onClick={() => onNavigate(getModulePath(courseId, result.nextModuleId!))}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                  >
                    <span>Next Module</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                {!result.passed && (
                  <button
                    type="button"
                    onClick={() => void loadTestSession(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Retry Test</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate(coursePath)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Back to Course</span>
                </button>
              </div>
            </div>

            {/* Per-Question Explanations */}
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Answer Review &amp; Explanations
              </h2>
              <ol className="space-y-3">
                {questions.map((q, idx) => {
                  const reviewItem = result.review.find((r) => r.questionId === q.id);
                  if (!reviewItem) return null;

                  const selectedOpt =
                    reviewItem.selectedId !== null
                      ? q.options.find((o) => o.id === reviewItem.selectedId)
                      : null;
                  const correctOpt = q.options.find((o) => o.id === reviewItem.correctId);

                  return (
                    <li
                      key={q.id}
                      className={`bg-[#14161e] border rounded-xl p-5 sm:p-6 space-y-3 ${
                        reviewItem.isCorrect ? 'border-emerald-500/35' : 'border-[#ea1d24]/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono text-neutral-400">
                          Question {idx + 1}
                        </span>
                        {reviewItem.isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Correct</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff7b80]">
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>{selectedOpt ? 'Incorrect' : 'Unanswered'}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                        {q.text}
                      </p>

                      <div className="space-y-1.5 text-xs sm:text-sm">
                        <p className="text-neutral-300">
                          <span className="text-neutral-400">Your answer: </span>
                          <span
                            className={
                              reviewItem.isCorrect
                                ? 'text-emerald-300 font-medium'
                                : 'text-[#ff7b80] font-medium'
                            }
                          >
                            {selectedOpt ? selectedOpt.text : 'Not answered'}
                          </span>
                        </p>
                        {!reviewItem.isCorrect && correctOpt && (
                          <p className="text-neutral-300">
                            <span className="text-neutral-400">Correct answer: </span>
                            <span className="text-emerald-300 font-medium">{correctOpt.text}</span>
                          </p>
                        )}
                      </div>

                      <div className="p-3.5 rounded-lg bg-[#101218] border border-[#232733] text-xs sm:text-sm text-neutral-300 leading-relaxed">
                        <span className="font-semibold text-white">Explanation: </span>
                        {reviewItem.explanation}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Mid-test Leave Confirmation Modal */}
      {leaveConfirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-test-title"
        >
          <div className="w-full max-w-md bg-[#14161e] border border-[#2a2f3e] rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 id="leave-test-title" className="text-lg font-bold text-white">
                  Leave module test?
                </h2>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  Your current answers have not been submitted yet and will be lost if you leave now.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLeaveConfirmTarget(null)}
                className="px-4 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = leaveConfirmTarget;
                  setLeaveConfirmTarget(null);
                  onNavigate(target);
                }}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
              >
                Leave Test
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
