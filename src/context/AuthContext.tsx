import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OperationType,
  buildFirestoreErrorInfo,
} from '../lib/firebase';
import { useToast } from './ToastContext';
import { trackEvent } from '../utils/analytics';

const REDIRECT_STORAGE_KEY = 'xenosis_auth_redirect';

function sanitizeRedirectPath(path: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  // Only allow safe internal relative paths (prevent open redirects like //evil.com)
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  return trimmed;
}

function getFriendlyAuthError(error: unknown): { title: string; message: string; type: 'info' | 'error' } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return {
        type: 'info',
        title: 'Sign-in cancelled',
        message: 'You closed the Google sign-in window. Click the button whenever you are ready.',
      };
    case 'auth/cancelled-popup-request':
      return {
        type: 'info',
        title: 'Sign-in already in progress',
        message: 'Please complete the existing Google sign-in popup window.',
      };
    case 'auth/popup-blocked':
      return {
        type: 'error',
        title: 'Pop-up blocked by browser',
        message: 'Please allow pop-ups for this site and try signing in with Google again.',
      };
    case 'auth/unauthorized-domain':
      return {
        type: 'error',
        title: 'Domain not authorized',
        message: 'Add this domain under Firebase Authentication → Settings → Authorized domains.',
      };
    case 'auth/network-request-failed':
      return {
        type: 'error',
        title: 'Network error',
        message: 'Check your internet connection and try signing in again.',
      };
    case 'auth/operation-not-allowed':
      return {
        type: 'error',
        title: 'Google sign-in not enabled',
        message: 'Enable Google provider in Firebase Console → Authentication → Sign-in method.',
      };
    default:
      return {
        type: 'error',
        title: 'Unable to sign in',
        message: 'Something went wrong during Google sign-in. Please try again in a moment.',
      };
  }
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signingIn: boolean;
  pendingRedirect: string | null;
  setPendingRedirect: (path: string | null) => void;
  consumePendingRedirect: () => string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureUserProfileDocument(firebaseUser: User): Promise<void> {
  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  let exists = false;
  try {
    const snap = await getDoc(userRef);
    exists = snap.exists();
  } catch (error) {
    console.error('Firestore Error: ', JSON.stringify(buildFirestoreErrorInfo(error, OperationType.GET, userPath)));
    throw error;
  }

  if (!exists) {
    const fallbackName = firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Learner';
    const name = (firebaseUser.displayName || fallbackName).trim().slice(0, 120);
    const email = (firebaseUser.email || '').trim().slice(0, 254);
    const photoURL = (firebaseUser.photoURL || '').trim().slice(0, 1000);

    try {
      await setDoc(userRef, {
        name,
        email,
        photoURL,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(buildFirestoreErrorInfo(error, OperationType.CREATE, userPath))
      );
      throw error;
    }
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [pendingRedirect, setPendingRedirectState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return sanitizeRedirectPath(window.sessionStorage.getItem(REDIRECT_STORAGE_KEY));
    } catch {
      return null;
    }
  });

  const { showToast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const setPendingRedirect = useCallback((path: string | null) => {
    const safe = sanitizeRedirectPath(path);
    setPendingRedirectState(safe);
    if (typeof window !== 'undefined') {
      try {
        if (safe) {
          window.sessionStorage.setItem(REDIRECT_STORAGE_KEY, safe);
        } else {
          window.sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
        }
      } catch {
        // Ignore storage quota / privacy mode failures
      }
    }
  }, []);

  const consumePendingRedirect = useCallback(() => {
    let target = pendingRedirect;
    if (!target && typeof window !== 'undefined') {
      try {
        target = sanitizeRedirectPath(window.sessionStorage.getItem(REDIRECT_STORAGE_KEY));
      } catch {
        target = null;
      }
    }
    setPendingRedirect(null);
    return target;
  }, [pendingRedirect, setPendingRedirect]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    if (signingIn) return null;
    setSigningIn(true);
    trackEvent('signin_click', { provider: 'google' });

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedInUser = credential.user;

      try {
        await ensureUserProfileDocument(signedInUser);
      } catch {
        // User is authenticated even if profile creation needs Firestore rules/setup
        showToast({
          type: 'info',
          title: 'Signed in with Google',
          message: 'Profile sync will complete once Firestore is configured.',
        });
        trackEvent('signin_success', { provider: 'google', profileSynced: false });
        return signedInUser;
      }

      trackEvent('signin_success', { provider: 'google', profileSynced: true });
      showToast({
        type: 'success',
        title: `Welcome, ${signedInUser.displayName?.split(' ')[0] || 'Learner'}!`,
        message: 'You are signed in with Google.',
      });
      return signedInUser;
    } catch (error) {
      const friendly = getFriendlyAuthError(error);
      showToast(friendly);
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [signingIn, showToast]);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      setPendingRedirect(null);
      showToast({
        type: 'info',
        title: 'Signed out',
        message: 'You have been signed out of your Xenosis account.',
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Sign-out failed',
        message: 'Could not complete sign-out. Please refresh and try again.',
      });
    }
  }, [setPendingRedirect, showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signingIn,
        pendingRedirect,
        setPendingRedirect,
        consumePendingRedirect,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
