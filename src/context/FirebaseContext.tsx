import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  signInWithGoogle as firebaseSignInWithGoogle,
  logoutFirebase
} from '../services/firebase';
import { storage } from '../services/storage';

interface FirebaseContextValue {
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const signingInRef = useRef(false);
  const activeUidRef = useRef<string | null>(null);

  const applySignedInUser = useCallback((user: FirebaseUser) => {
    if (activeUidRef.current === user.uid) {
      setAuthReady(true);
      return;
    }
    activeUidRef.current = user.uid;
    storage.setAuthenticatedUserLocal(user);
    setFirebaseUser(user);
    setAuthReady(true);
  }, []);

  useEffect(() => {
    const activeAuth = auth;
    if (!activeAuth) {
      setAuthReady(true);
      setAuthError('Firebase Authentication is not configured.');
      return;
    }

    let resolved = false;
    const failsafeTimer = window.setTimeout(() => {
      if (!resolved) {
        if (activeAuth.currentUser) {
          applySignedInUser(activeAuth.currentUser);
        } else {
          setAuthReady(true);
        }
      }
    }, 8000);

    // Wait for initial persistence restoration cleanly
    activeAuth.authStateReady?.().then(() => {
      resolved = true;
      window.clearTimeout(failsafeTimer);
      if (activeAuth.currentUser) {
        applySignedInUser(activeAuth.currentUser);
      } else {
        setAuthReady(true);
      }
    }).catch(() => {});

    const unsubscribe = onAuthStateChanged(activeAuth, (user) => {
      resolved = true;
      window.clearTimeout(failsafeTimer);
      try {
        if (user) {
          applySignedInUser(user);
        } else {
          storage.clearAuthenticatedSession();
          setFirebaseUser(null);
          setAuthReady(true);
        }
      } catch (err) {
        console.error('Auth state initialization error:', err);
        setAuthError(err instanceof Error ? err.message : 'Failed to initialize shop session.');
        setAuthReady(true);
      }
    });

    return () => {
      window.clearTimeout(failsafeTimer);
      unsubscribe();
    };
  }, [applySignedInUser]);

  const signInWithGoogle = useCallback(async () => {
    if (signingInRef.current) return;
    signingInRef.current = true;
    setAuthError(null);
    setIsSigningIn(true);

    try {
      const user = await firebaseSignInWithGoogle();
      if (user) {
        applySignedInUser(user);
      }
    } catch (err: any) {
      // Check if Firebase Auth actually signed the user in despite a popup handoff hiccup
      if (auth?.currentUser) {
        applySignedInUser(auth.currentUser);
        return;
      }

      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in window was closed before completing. Please tap "Continue with Google" again.');
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError('Previous sign-in request was cancelled. Please tap "Continue with Google" once and wait.');
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Authentication. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setAuthError(err?.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      signingInRef.current = false;
      setIsSigningIn(false);
    }
  }, [applySignedInUser]);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await logoutFirebase();
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        firebaseUser,
        authReady,
        isSigningIn,
        authError,
        signInWithGoogle,
        signOut,
        clearAuthError
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
