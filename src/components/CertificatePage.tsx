import React, { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { findUserCourseEnrollment } from '../lib/enrollmentQuery';
import { ApiClientError, callAuthenticatedApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CERTIFICATE_CONFIG } from '../config/certificateConfig';
import {
  ROUTE_PATHS,
  getCoursePath,
  getVerifyPath,
} from '../utils/router';
import {
  CertificateRenderData,
  downloadCertificatePdf,
} from '../utils/certificatePdf';
import { buildLinkedInAddCertificationUrl } from '../utils/testEngine';
import { trackEvent } from '../utils/analytics';
import {
  FREE_PYTHON_CERT_COURSE_ID,
  PYTHON_COURSE_META,
} from '../data/pythonCourseData';
import { normalizeStringIdList } from '../utils/courseProgress';
import {
  areAllPythonModulesCompleted,
  buildPythonCertificateId,
} from '../utils/pythonProgress';

interface CertificatePageProps {
  courseId: string;
  onNavigate: (to: string) => void;
}

const PREVIEW_BASE_WIDTH = 1050;
const PREVIEW_BASE_HEIGHT = 742; // 297:210 landscape A4 ratio

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Issued today';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export const CertificatePage: React.FC<CertificatePageProps> = ({ courseId, onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const issuedTrackRef = useRef<string>('');
  const redirectKeyRef = useRef<string>('');

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorTitle, setErrorTitle] = useState<string>('Could not load certificate');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [cert, setCert] = useState<CertificateRenderData | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [previewScale, setPreviewScale] = useState<number>(1);

  const loadAndIssueCertificate = useCallback(async () => {
    if (!user) return;
    setStatus('loading');
    setErrorMessage('');

    try {
      const isPythonCourse = courseId === FREE_PYTHON_CERT_COURSE_ID;
      const enrollmentSnap = await findUserCourseEnrollment(user.uid, courseId);
      if (!enrollmentSnap) {
        const key = `not-enrolled:${courseId}`;
        if (redirectKeyRef.current !== key) {
          redirectKeyRef.current = key;
          showToast({
            type: 'info',
            title: 'Enrollment required',
            message: 'Enroll and complete the course to earn your certificate.',
          });
          onNavigate(
            isPythonCourse
              ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
              : ROUTE_PATHS.FREE_AI_CERTIFICATE
          );
        }
        return;
      }

      const eData = enrollmentSnap.data();
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.xenosis.in';

      if (isPythonCourse) {
        const readModules = normalizeStringIdList(eData.readModules);
        if (!areAllPythonModulesCompleted(readModules)) {
          const key = `incomplete:${courseId}`;
          if (redirectKeyRef.current !== key) {
            redirectKeyRef.current = key;
            showToast({
              type: 'info',
              title: 'Course not completed yet',
              message: `Complete all 8 modules and their practice exercises (${readModules.length}/8 done) to unlock your certificate.`,
            });
            onNavigate(getCoursePath(courseId));
          }
          return;
        }

        const certId = buildPythonCertificateId(user.uid);
        const learnerName =
          typeof eData.fullName === 'string' && eData.fullName.trim()
            ? eData.fullName.trim()
            : user.displayName?.trim() || 'Certified Learner';
        const courseUrl = `${origin}${ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}`;

        const pythonCert: CertificateRenderData = {
          certId,
          courseId: FREE_PYTHON_CERT_COURSE_ID,
          courseTitle: PYTHON_COURSE_META.title,
          fullName: learnerName,
          issuedAt: new Date().toISOString(),
          grade: 'Completed',
          badgeLabel: 'COMPLETION CREDENTIAL',
          qrCaption: 'Scan to view course',
          subline:
            'Having completed all 8 self-paced Python modules and all 28 hands-on practice exercises, from fundamentals to Object-Oriented Programming.',
          isClientIssued: true,
        };

        const qrUrl = await QRCode.toDataURL(courseUrl, {
          margin: 1,
          width: 240,
          color: {
            dark: '#0e0f13',
            light: '#ffffff',
          },
        });

        setCert(pythonCert);
        setQrDataUrl(qrUrl);
        setStatus('ready');

        if (issuedTrackRef.current !== certId) {
          issuedTrackRef.current = certId;
          trackEvent('certificate_issued', {
            courseId,
            certId,
          });
        }
        return;
      }

      if (eData.courseStatus !== 'completed') {
        const key = `incomplete:${courseId}`;
        if (redirectKeyRef.current !== key) {
          redirectKeyRef.current = key;
          showToast({
            type: 'info',
            title: 'Course not completed yet',
            message: 'Pass all module tests to unlock your official certificate.',
          });
          onNavigate(getCoursePath(courseId));
        }
        return;
      }

      const issued = await callAuthenticatedApi<CertificateRenderData>('/api/issue-certificate', {
        courseId,
      });

      const verifyUrl = `${origin}${getVerifyPath(issued.certId)}`;

      const qrUrl = await QRCode.toDataURL(verifyUrl, {
        margin: 1,
        width: 240,
        color: {
          dark: '#0e0f13',
          light: '#ffffff',
        },
      });

      setCert(issued);
      setQrDataUrl(qrUrl);
      setStatus('ready');

      if (issuedTrackRef.current !== issued.certId) {
        issuedTrackRef.current = issued.certId;
        trackEvent('certificate_issued', {
          courseId,
          certId: issued.certId,
        });
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 403) {
          showToast({
            type: 'info',
            title: error.title,
            message: error.message,
          });
          onNavigate(getCoursePath(courseId));
          return;
        }
        setErrorTitle(error.title);
        setErrorMessage(error.message);
        setStatus('error');
        return;
      }

      setErrorTitle('Could not issue certificate');
      setErrorMessage('Please check your connection and try again.');
      setStatus('error');
    }
  }, [user, courseId, onNavigate, showToast]);

  useEffect(() => {
    redirectKeyRef.current = '';
    void loadAndIssueCertificate();
  }, [loadAndIssueCertificate]);

  // Scale the fixed-aspect landscape A4 certificate preview smoothly to fit any screen
  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;

    const updateScale = () => {
      const availableWidth = container.clientWidth;
      if (availableWidth > 0) {
        setPreviewScale(Math.min(1, availableWidth / PREVIEW_BASE_WIDTH));
      }
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(container);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateScale, { passive: true });
    return () => window.removeEventListener('resize', updateScale);
  }, [status]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.xenosis.in';
  const verifyPath = cert
    ? cert.isClientIssued
      ? ROUTE_PATHS.FREE_PYTHON_CERTIFICATE
      : getVerifyPath(cert.certId)
    : '';
  const verifyUrl = cert ? `${origin}${verifyPath}` : '';

  const linkedInUrl = cert
    ? buildLinkedInAddCertificationUrl({
        courseTitle: cert.courseTitle,
        organizationName: CERTIFICATE_CONFIG.organizationName,
        issuedAtIso: cert.issuedAt,
        certUrl: verifyUrl,
        certId: cert.certId,
      })
    : '#';

  const handleDownloadPdf = async () => {
    if (!cert || downloading) return;
    setDownloading(true);
    try {
      const fileName = await downloadCertificatePdf(cert, verifyUrl);
      showToast({
        type: 'success',
        title: 'PDF downloaded',
        message: `Saved ${fileName}`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Download failed',
        message: 'Unable to generate PDF in this browser. Please try again.',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyVerifyLink = async () => {
    if (!verifyUrl) return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      showToast({
        type: 'success',
        title: 'Verification link copied',
        message: 'Share this URL so anyone can verify your certificate.',
      });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast({
        type: 'info',
        title: 'Copy link',
        message: verifyUrl,
      });
    }
  };

  const coursePath = getCoursePath(courseId);

  return (
    <section className="min-h-[80vh] bg-[#0e0f13] pt-28 sm:pt-32 pb-20 border-b border-[#1f222b]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href={coursePath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(coursePath);
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Course</span>
          </a>

          <a
            href={ROUTE_PATHS.MY_COURSES}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(ROUTE_PATHS.MY_COURSES);
            }}
            className="text-xs sm:text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            My Courses →
          </a>
        </div>

        {/* Loading Skeleton */}
        {status === 'loading' && (
          <div className="space-y-6" role="status" aria-label="Generating your certificate">
            <div className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="h-5 w-40 rounded bg-[#1f2330] animate-pulse" />
              <div className="h-9 w-2/3 rounded bg-[#1f2330] animate-pulse" />
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="h-11 w-40 rounded-lg bg-[#1f2330] animate-pulse" />
                <div className="h-11 w-44 rounded-lg bg-[#1f2330] animate-pulse" />
                <div className="h-11 w-48 rounded-lg bg-[#1f2330] animate-pulse" />
              </div>
            </div>
            <div className="aspect-[297/210] w-full rounded-2xl bg-[#14161e] border border-[#262a37] animate-pulse flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-neutral-400">
                <Loader2 className="w-7 h-7 text-[#ea1d24] animate-spin" aria-hidden="true" />
                <span className="text-sm font-medium">Issuing verified certificate…</span>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div
            role="alert"
            className="bg-[#14161e] border border-[#ea1d24]/40 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto"
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#1c1317] border border-[#ea1d24]/40 flex items-center justify-center text-[#ea1d24]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-white">{errorTitle}</h1>
              <p className="text-sm text-neutral-300 leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadAndIssueCertificate()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Ready Certificate Preview & Actions */}
        {status === 'ready' && cert && (
          <>
            {/* Header + Action Buttons */}
            <header className="bg-[#14161e] border border-[#262a37] rounded-2xl p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {cert.isClientIssued
                        ? 'Completion Credential'
                        : 'Official Verified Credential'}
                    </span>
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Your Certificate is Ready
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-400">
                    Certificate ID:{' '}
                    <span className="font-mono text-neutral-200 font-semibold">{cert.certId}</span>
                    {typeof cert.averageScore === 'number' && (
                      <span> · Average score: {cert.averageScore}%</span>
                    )}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/35 text-xs font-semibold text-emerald-300 self-start sm:self-center">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>{cert.grade || 'Verified'}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownloadPdf()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#ea1d24] hover:bg-[#d0151c] active:bg-[#b31016] disabled:opacity-65 rounded-lg transition-colors shadow-md subtle-lift cursor-pointer"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Preparing PDF…</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>

                <a
                  href={linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0a66c2] hover:bg-[#0958a8] rounded-lg transition-colors shadow-sm subtle-lift"
                >
                  <span>Share on LinkedIn</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyVerifyLink()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-neutral-200 hover:text-white bg-[#1a1d27] hover:bg-[#232735] border border-[#2d3242] rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>{cert.isClientIssued ? 'Copy course link' : 'Copy verification link'}</span>
                    </>
                  )}
                </button>
              </div>
            </header>

            {/* Landscape A4 Certificate Preview (scales proportionally on small viewports) */}
            <div className="space-y-3">
              <div
                ref={previewContainerRef}
                className="w-full overflow-hidden rounded-2xl border border-[#2a2f3e] shadow-2xl bg-[#0a0b0d]"
                style={{ height: `${Math.round(PREVIEW_BASE_HEIGHT * previewScale)}px` }}
              >
                <div
                  style={{
                    width: `${PREVIEW_BASE_WIDTH}px`,
                    height: `${PREVIEW_BASE_HEIGHT}px`,
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                  }}
                  className="relative bg-[#0e0f13] p-[34px] select-none"
                >
                  <div className="w-full h-full bg-[#14161e] border-[3px] border-[#ea1d24] rounded-xl p-3 relative flex flex-col justify-between">
                    {/* Inner hairline frame */}
                    <div className="w-full h-full border border-[#383e52] rounded-lg px-12 py-9 flex flex-col justify-between relative overflow-hidden">
                      {/* Top crimson accent strip */}
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#ea1d24]" />

                      {/* Header Row */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-3.5">
                          <img
                            src="/assets/aistudio/logo_f53aa2a1.png"
                            alt="Xenosis IT Solutions"
                            className="w-12 h-12 object-contain rounded-md"
                          />
                          <div>
                            <div className="text-xl font-bold tracking-tight">
                              <span className="text-[#ea1d24]">XENOSIS</span>{' '}
                              <span className="text-white">IT SOLUTIONS</span>
                            </div>
                            <p className="text-xs text-neutral-400">
                              {CERTIFICATE_CONFIG.organizationTagline}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 py-2 rounded-lg bg-[#1a1d27] border border-[#2e3446] text-center">
                          <div className="text-[10px] font-bold tracking-widest uppercase text-emerald-400">
                            {cert.badgeLabel || 'Verified Credential'}
                          </div>
                          <div className="text-xs font-mono font-bold text-neutral-100 mt-0.5">
                            {cert.certId}
                          </div>
                        </div>
                      </div>

                      {/* Center Body */}
                      <div className="text-center space-y-4 my-auto py-4">
                        <div className="space-y-2.5">
                          <h2 className="text-[36px] font-bold tracking-wider uppercase text-white">
                            {CERTIFICATE_CONFIG.certificateTitle}
                          </h2>
                          <div className="w-28 h-[3px] bg-[#ea1d24] mx-auto rounded-full" />
                        </div>

                        <p className="text-base text-neutral-300 pt-2">
                          {CERTIFICATE_CONFIG.introLine}
                        </p>

                        <div className="inline-block px-8 pb-2 border-b border-[#41485c]">
                          <p className="text-[40px] font-bold text-white tracking-tight leading-tight">
                            {cert.fullName}
                          </p>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <p className="text-base text-neutral-300">
                            {CERTIFICATE_CONFIG.completionPhrasePrefix}
                          </p>
                          <p className="text-2xl font-bold text-[#ea1d24]">{cert.courseTitle}</p>
                        </div>

                        <p className="text-xs text-neutral-400 max-w-2xl mx-auto leading-relaxed">
                          {cert.subline || (
                            <>
                              Having completed all self-paced learning modules and passed all required
                              assessments
                              {typeof cert.averageScore === 'number'
                                ? ` with an average score of ${cert.averageScore}%${cert.grade ? ` (${cert.grade})` : ''}`
                                : ''}
                              .
                            </>
                          )}
                        </p>
                      </div>

                      {/* Footer Metadata, Signatory & QR */}
                      <div className="pt-5 border-t border-[#282d3c] grid grid-cols-3 items-end gap-6">
                        <div className="space-y-2.5 text-left">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                              Date of Issue
                            </p>
                            <p className="text-sm font-semibold text-white">
                              {formatDate(cert.issuedAt)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                              Certificate ID
                            </p>
                            <p className="text-sm font-mono font-semibold text-neutral-200">
                              {cert.certId}
                            </p>
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="w-56 border-t border-[#646c82] mx-auto pt-2">
                            <p className="text-sm font-bold text-white">
                              {CERTIFICATE_CONFIG.signatoryName}
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              {CERTIFICATE_CONFIG.signatoryTitle}
                            </p>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#ea1d24] mt-0.5">
                              {CERTIFICATE_CONFIG.signatoryNote}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end">
                          {qrDataUrl && (
                            <div className="p-1.5 bg-white rounded-md shadow-sm">
                              <img
                                src={qrDataUrl}
                                alt={`QR code linking to ${verifyUrl}`}
                                className="w-20 h-20 block"
                              />
                            </div>
                          )}
                          <span className="text-[10px] text-neutral-400 mt-1.5">
                            {cert.qrCaption || 'Scan to verify'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 px-1">
                <span>
                  {cert.isClientIssued ? 'Course link: ' : 'Public verification URL: '}
                  <a
                    href={verifyPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(verifyPath);
                    }}
                    className="text-neutral-200 hover:text-[#ea1d24] underline underline-offset-2 font-mono"
                  >
                    {verifyUrl}
                  </a>
                </span>
                <span>Downloaded PDF is always rendered at full landscape A4 resolution.</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
