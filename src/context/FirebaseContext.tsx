import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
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
          storage.setAuthenticatedUserLocal(activeAuth.currentUser);
          setFirebaseUser(activeAuth.currentUser);
        }
        setAuthReady(true);
      }
    }, 3500);

    const unsubscribe = onAuthStateChanged(activeAuth, (user) => {
      resolved = true;
      window.clearTimeout(failsafeTimer);
      try {
        if (user) {
          storage.setAuthenticatedUserLocal(user);
          setFirebaseUser(user);
        } else {
          storage.clearAuthenticatedSession();
          setFirebaseUser(null);
        }
      } catch (err) {
        console.error('Auth state initialization error:', err);
        setAuthError(err instanceof Error ? err.message : 'Failed to initialize shop session.');
      } finally {
        setAuthReady(true);
      }
    });

    return () => {
      window.clearTimeout(failsafeTimer);
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await firebaseSignInWithGoogle();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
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
      setIsSigningIn(false);
    }
  }, []);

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
