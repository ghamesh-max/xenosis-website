import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Lightbulb,
  Terminal,
} from 'lucide-react';
import type { PracticeProblem } from '../data/pythonCourseData';

interface PracticeProblemCardProps {
  problem: PracticeProblem;
  isDone: boolean;
  onToggleDone: (id: string) => void;
}

export const PracticeProblemCard: React.FC<PracticeProblemCardProps> = ({
  problem,
  isDone,
  onToggleDone,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(problem.solution);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <article
      className={`rounded-xl border transition-colors p-5 sm:p-6 space-y-4 ${
        isDone
          ? 'bg-[#121916] border-emerald-500/35'
          : 'bg-[#14161e] border-[#232733] hover:border-[#343a4c]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400 tabular-nums">
            <span className="font-semibold text-[#ea1d24]">
              {problem.codeLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{problem.category}</span>
          </div>
          <h4 className="text-base font-semibold text-white leading-snug">
            {problem.question}
          </h4>
        </div>

        <button
          type="button"
          onClick={() => onToggleDone(problem.id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24] ${
            isDone
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/20'
              : 'bg-[#1b1e29] text-neutral-200 border-[#2d3242] hover:text-white hover:border-[#ea1d24]/60'
          }`}
          aria-pressed={isDone}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isDone ? 'Solved' : 'Mark Solved'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-neutral-200 bg-[#1a1d27] hover:bg-[#232735] border border-[#2c3142] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
          aria-expanded={showHint}
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          aria-expanded={showSolution}
        >
          <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showSolution ? 'Hide Solution' : 'Show Solution'}</span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-lg bg-[#1a1714] border border-amber-500/30 border-l-4 border-l-amber-400 px-4 py-3 text-xs sm:text-sm text-amber-100 leading-relaxed">
          <span className="font-semibold text-amber-300">Hint: </span>
          {problem.hint}
        </div>
      )}

      {showSolution && (
        <div className="space-y-3 pt-1">
          <div className="rounded-xl overflow-hidden bg-[#0c0d12] border border-[#242836]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#141720] border-b border-[#242836]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                Python Solution
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-neutral-300 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#2c3142] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea1d24]"
                aria-label={copied ? 'Solution copied' : 'Copy solution code'}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-neutral-200 leading-relaxed">
              <code>{problem.solution}</code>
            </pre>
          </div>

          <div className="rounded-xl overflow-hidden bg-[#090a0e] border border-[#1f2330]">
            <div className="px-4 py-1.5 bg-[#101219] border-b border-[#1f2330]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#ea1d24]">
                Expected Output
              </span>
            </div>
            <pre className="px-4 py-3 overflow-x-auto text-xs sm:text-sm font-mono text-neutral-300 leading-relaxed">
              <code>{problem.output}</code>
            </pre>
          </div>

          {problem.explanation && (
            <p className="text-xs sm:text-sm text-neutral-300 pl-3 border-l-2 border-[#ea1d24] leading-relaxed">
              {problem.explanation}
            </p>
          )}
        </div>
      )}
    </article>
  );
};
