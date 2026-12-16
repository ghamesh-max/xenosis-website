import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ApiClientError, callPublicGetApi } from '../lib/api';
import { ROUTE_PATHS, getVerifyPath } from '../utils/router';

interface VerifyCertificatePageProps {
  certId: string;
  onNavigate: (to: string) => void;
}

interface VerifyCertificateResponse {
  valid: boolean;
  certId?: string;
  fullName?: string;
  courseTitle?: string;
  issuedAt?: string;
}

function formatVerifyDate(iso?: string): string {
  if (!iso) return 'Verified';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Verified';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export const VerifyCertificatePage: React.FC<VerifyCertificatePageProps> = ({
  certId,
  onNavigate,
}) => {
  const [status, setStatus] = useState<'loading' | 'valid' | 'invalid' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [data, setData] = useState<VerifyCertificateResponse | null>(null);
  const [lookupInput, setLookupInput] = useState<string>(certId);

  const verifyId = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    setLookupInput(certId);

    try {
      const response = await callPublicGetApi<VerifyCertificateResponse>(
        `/api/verify-certificate?id=${encodeURIComponent(certId)}`
      );
      setData(response);
      setStatus(response.valid ? 'valid' : 'invalid');
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Could not verify this certificate right now.');
      }
      setStatus('error');
    }
  }, [certId]);

  useEffect(() => {
    void verifyId();
  }, [verifyId]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) return;
    onNavigate(getVerifyPath(cleaned));
  };

  return (
    <section className="min-h-[80vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Loading Skeleton */}
        {status === 'loading' && (
          <div
            className="bg-[#14161e] border border-[#262a37] rounded-2xl p-8 space-y-5"
            role="status"
            aria-label="Verifying certificate"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-[#1f2330] animate-pulse" />
            <div className="h-7 w-2/3 mx-auto rounded bg-[#1f2330] animate-pulse" />
            <div className="h-24 w-full rounded-xl bg-[#101218] animate-pulse" />
          </div>
        )}

        {/* Valid Certificate State */}
        {status === 'valid' && data && (
          <div className="bg-[#14161e] border border-emerald-500/40 rounded-2xl p-7 sm:p-10 shadow-2xl space-y-6">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Valid Certificate</span>
              </span>

              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {data.fullName}
              </h1>
              <p className="text-sm text-neutral-300">
                Issued by <strong className="text-white">Xenosis IT Solutions</strong>
              </p>
            </div>

            <dl className="bg-[#101218] border border-[#232733] rounded-xl p-5 space-y-3.5 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[#1f222b]">
                <dt className="text-neutral-400">Course</dt>
                <dd className="font-semibold text-white sm:text-right">{data.courseTitle}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[#1f222b]">
                <dt className="text-neutral-400">Certificate ID</dt>
                <dd className="font-mono font-semibold text-neutral-100">
                  {data.certId || certId}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-neutral-400 inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
                  <span>Issue Date</span>
                </dt>
                <dd className="font-medium text-neutral-200">{formatVerifyDate(data.issuedAt)}</dd>
              </div>
            </dl>

            <div className="text-center pt-1">
              <a
                href={ROUTE_PATHS.FREE_AI_CERTIFICATE}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATE);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors subtle-lift"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>Explore Free AI Certification</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Invalid Certificate State */}
        {status === 'invalid' && (
          <div className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-7 sm:p-10 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <XCircle className="w-9 h-9" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Certificate not found
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed max-w-md mx-auto">
                No official Xenosis IT Solutions certificate matches{' '}
                <span className="font-mono text-white">{certId}</span>. Check the ID for typos and
                try again.
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-8 text-center space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-white">Verification unavailable</h1>
              <p className="text-sm text-neutral-300">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => void verifyId()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Quick Lookup Form for another Certificate ID */}
        <form
          onSubmit={handleLookupSubmit}
          className="bg-[#14161e] border border-[#262a37] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3"
        >
          <label htmlFor="verify-cert-lookup" className="sr-only">
            Verify another certificate ID
          </label>
          <input
            id="verify-cert-lookup"
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder="Enter Certificate ID (e.g. XEN-AI-2026-XXXXXX)"
            className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#0e0f13] border border-[#2d3242] text-sm font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#ea1d24]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#ea1d24]" aria-hidden="true" />
            <span>Verify ID</span>
          </button>
        </form>
      </div>
    </section>
  );
};
