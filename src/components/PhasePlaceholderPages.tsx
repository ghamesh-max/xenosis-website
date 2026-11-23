import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROUTE_PATHS, getEnrollPath } from '../utils/router';
import { FREE_AI_CERT_COURSE_ID } from '../data/certificationData';

interface EnrollPlaceholderPageProps {
  courseId: string;
  onNavigate: (to: string) => void;
}

export const EnrollPlaceholderPage: React.FC<EnrollPlaceholderPageProps> = ({ courseId, onNavigate }) => {
  const { user } = useAuth();

  return (
    <section className="min-h-[72vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#ea1d24]/15 border border-[#ea1d24]/40 text-xs font-semibold text-[#ff6b70]">
            <Sparkles className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
            <span>Coming in next phase</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Course Enrollment
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              You&apos;re signed in and authorized to enroll in{' '}
              <span className="font-mono text-white">{courseId}</span>. The full enrollment form (certificate name,
              mobile validation, background details, and duplicate enrollment check) is coming in Phase 2.
            </p>
          </div>

          {user && (
            <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Signed-in user'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#2f3444]"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#1a1d27] border border-[#2f3444] flex items-center justify-center text-sm font-bold text-white">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.displayName || 'Learner'}</p>
                <p className="text-xs text-neutral-400 truncate">{user.email}</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Verified
              </span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#101218] border border-[#232733] space-y-2 text-xs text-neutral-400">
            <div className="flex items-center gap-2 text-neutral-200 font-semibold">
              <ClipboardList className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
              <span>Phase 1 Route Guard Active</span>
            </div>
            <p className="leading-relaxed">
              This route is protected by <code className="font-mono text-neutral-200">ProtectedRoute</code> and your{' '}
              <code className="font-mono text-neutral-200">users/{user?.uid || '{uid}'}</code> profile is ready in
              Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATION)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Certification</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Go to My Courses</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

interface MyCoursesPlaceholderPageProps {
  onNavigate: (to: string) => void;
}

export const MyCoursesPlaceholderPage: React.FC<MyCoursesPlaceholderPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <section className="min-h-[72vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-10 shadow-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#ea1d24]/15 border border-[#ea1d24]/40 text-xs font-semibold text-[#ff6b70]">
            <Sparkles className="w-3.5 h-3.5 text-[#ea1d24]" aria-hidden="true" />
            <span>Coming in next phase</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">My Courses</h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Welcome{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}. Your enrolled courses,
              module progress tracking, and certificate downloads are coming in Phase 3.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#101218] border border-dashed border-[#2c3142] text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1a1d27] border border-[#2b3040] flex items-center justify-center text-[#ea1d24]">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-white">You haven&apos;t enrolled yet</p>
            <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
              Once Phase 2 enrollment is enabled, your enrolled courses and real-time completion progress will appear
              right here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATION)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <span>View Free AI Certification</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(getEnrollPath(FREE_AI_CERT_COURSE_ID))}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-200 hover:text-white bg-[#191b22] hover:bg-[#232630] border border-[#2b2f3d] rounded-lg transition-colors cursor-pointer"
            >
              <span>Preview Enrollment Route</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
