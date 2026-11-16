import React, { useEffect } from 'react';

interface LoadingScreenProps {
  /** Minimum time (ms) to keep the loading screen visible for a smooth transition. */
  minDisplayMs?: number;
  /** Maximum time (ms) to wait for fonts and window load before revealing anyway. */
  maxWaitMs?: number;
  /** Optional callback invoked once the loading overlay begins fading out. */
  onReady?: () => void;
}

const FADE_DURATION_MS = 400;

function waitWithTimeout(promise: Promise<unknown>, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const timer = window.setTimeout(done, timeoutMs);
    promise.then(
      () => {
        window.clearTimeout(timer);
        done();
      },
      () => {
        window.clearTimeout(timer);
        done();
      }
    );
  });
}

function waitForWindowLoad(timeoutMs: number): Promise<void> {
  if (document.readyState === 'complete') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        window.removeEventListener('load', done);
        resolve();
      }
    };
    const timer = window.setTimeout(done, timeoutMs);
    window.addEventListener(
      'load',
      () => {
        window.clearTimeout(timer);
        done();
      },
      { once: true }
    );
  });
}

function waitForNextFrames(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        resolve();
      });
    });
  });
}

/**
 * Coordinates the initial static preloader (#app-preloader in index.html)
 * so there is zero white flash, FOUC, or FOUT on refresh, then smoothly
 * fades out the loading screen once fonts, styles, and the React tree are ready.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  minDisplayMs = 350,
  maxWaitMs = 1800,
  onReady,
}) => {
  useEffect(() => {
    let cancelled = false;
    let removeTimer: number | null = null;
    const mountTime = performance.now();

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealApp = async () => {
      const fontsPromise =
        document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

      await Promise.all([
        waitWithTimeout(fontsPromise, maxWaitMs),
        waitForWindowLoad(maxWaitMs),
        waitForNextFrames(),
      ]);

      if (cancelled) return;

      const elapsed = performance.now() - mountTime;
      const effectiveMin = prefersReducedMotion ? 0 : minDisplayMs;
      const remaining = Math.max(0, effectiveMin - elapsed);

      if (remaining > 0) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, remaining);
        });
      }

      if (cancelled) return;

      const preloader = document.getElementById('app-preloader');
      const progressBar = document.getElementById('app-preloader-bar');

      if (progressBar) {
        progressBar.setAttribute('data-complete', 'true');
      }

      // Reveal #root and release scroll lock smoothly
      document.documentElement.classList.remove('app-preloading');
      document.documentElement.setAttribute('data-app-ready', 'true');

      if (preloader) {
        preloader.setAttribute('data-state', 'hiding');
        preloader.setAttribute('aria-hidden', 'true');

        removeTimer = window.setTimeout(
          () => {
            if (!cancelled && preloader.parentNode) {
              preloader.parentNode.removeChild(preloader);
            }
          },
          prefersReducedMotion ? 20 : FADE_DURATION_MS
        );
      }

      onReady?.();
    };

    void revealApp();

    return () => {
      cancelled = true;
      if (removeTimer !== null) {
        window.clearTimeout(removeTimer);
      }
    };
  }, [minDisplayMs, maxWaitMs, onReady]);

  return null;
};
