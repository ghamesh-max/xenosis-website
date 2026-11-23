import React from 'react';
import { ArrowLeft, Award, BookOpen, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { ROUTE_PATHS, getCoursePath, getModulePath } from '../utils/router';

interface ModuleTestPlaceholderPageProps {
  courseId: string;
  moduleId: string;
  onNavigate: (to: string) => void;
}

export const ModuleTestPlaceholderPage: React.FC<ModuleTestPlaceholderPageProps> = ({
  courseId,
  moduleId,
  onNavigate,
}) => {
  const modulePath = getModulePath(courseId, moduleId);
  const coursePath = getCoursePath(courseId);

  return (
    <section className="min-h-[75vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-7 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
            <ClipboardCheck className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Module marked as read</span>
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Test coming in the next phase
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-lg mx-auto">
              Your reading progress for this module has been saved. Interactive module quizzes with server-side grading
              and automatic next-module unlocks are launching in Phase 4.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(modulePath)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer subtle-lift"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Module</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(coursePath)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Course Overview</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

interface CertificatePlaceholderPageProps {
  courseId: string;
  onNavigate: (to: string) => void;
}

export const CertificatePlaceholderPage: React.FC<CertificatePlaceholderPageProps> = ({
  courseId,
  onNavigate,
}) => {
  const coursePath = getCoursePath(courseId);

  return (
    <section className="min-h-[75vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-7 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
            <Award className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-md bg-[#1a1d27] border border-[#2d3242] text-xs font-semibold uppercase tracking-wider text-neutral-300">
              Official Certification
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Certificate coming in the next phase
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-lg mx-auto">
              Verified PDF certificate downloads, QR verification links, and one-click LinkedIn sharing will unlock
              automatically once the certification delivery phase goes live.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(coursePath)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer subtle-lift"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Course</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(ROUTE_PATHS.MY_COURSES)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
            >
              <span>My Courses</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
