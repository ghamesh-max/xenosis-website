import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ROUTE_PATHS } from '../utils/router';

interface ProtectedRouteProps {
  currentPath: string;
  onNavigate: (to: string) => void;
  children: React.ReactNode;
}

/**
 * Route guard for authenticated certification pages.
 * Unauthenticated visitors are saved in pendingRedirect and sent to
 * /free-ai-certification with a friendly sign-in prompt, then returned
 * automatically after Google sign-in.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const { user, loading, setPendingRedirect } = useAuth();
  const { showToast } = useToast();
  const redirectedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (loading || user) {
      redirectedPathRef.current = null;
      return;
    }

    if (redirectedPathRef.current === currentPath) return;
    redirectedPathRef.current = currentPath;

    setPendingRedirect(currentPath);
    showToast({
      type: 'info',
      title: 'Sign in required',
      message: 'Please sign in with Google to continue to your requested page.',
    });
    onNavigate(ROUTE_PATHS.FREE_AI_CERTIFICATION);
  }, [loading, user, currentPath, setPendingRedirect, showToast, onNavigate]);

  if (loading) {
    return (
      <section className="min-h-[65vh] bg-[#0e0f13] pt-32 pb-24 flex items-center justify-center border-b border-[#1f222b]">
        <div className="flex flex-col items-center gap-3 text-center px-4" role="status" aria-live="polite">
          <Loader2 className="w-7 h-7 text-[#ea1d24] animate-spin" aria-hidden="true" />
          <p className="text-sm font-medium text-neutral-300">Checking your session…</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="min-h-[65vh] bg-[#0e0f13] pt-32 pb-24 flex items-center justify-center border-b border-[#1f222b]">
        <div className="flex flex-col items-center gap-3 text-center px-4" role="status" aria-live="polite">
          <Loader2 className="w-6 h-6 text-[#ea1d24] animate-spin" aria-hidden="true" />
          <p className="text-sm font-medium text-neutral-300">Redirecting to sign in…</p>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};
