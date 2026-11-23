export type CertificationAnalyticsEvent =
  | 'landing_view'
  | 'signin_click'
  | 'signin_success'
  | 'enroll_submit'
  | 'module_complete'
  | 'test_pass'
  | 'certificate_issued'
  | 'feedback_submit';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Lightweight analytics event dispatcher that forwards events to gtag/dataLayer
 * when available without blocking user interaction.
 */
export function trackEvent(
  eventName: CertificationAnalyticsEvent,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
    }
    window.dispatchEvent(
      new CustomEvent('xenosis:analytics', {
        detail: { event: eventName, params, timestamp: Date.now() },
      })
    );
  } catch {
    // Analytics must never interrupt UX
  }
}
