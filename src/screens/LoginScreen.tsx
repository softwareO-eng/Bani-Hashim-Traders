import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useFirebaseAuth } from '../context/FirebaseContext';
import { Store, Globe, ShieldCheck, Loader2, Lock } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';

export const LoginScreen: React.FC = () => {
  const { t, isRTL, language, toggleLanguage } = useLanguage();
  const { signInWithGoogle, isSigningIn, authError, clearAuthError } = useFirebaseAuth();

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden select-none">
      {/* Subtle ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Language Switcher */}
      <div className="absolute top-4 right-4 z-10">
        <button
          type="button"
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 backdrop-blur-md transition-all active:scale-95"
        >
          <Globe className="w-4 h-4 text-emerald-400" />
          <span>{language === 'en' ? 'اردو' : 'English'}</span>
        </button>
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-6 sm:p-8 relative z-10 border border-slate-100">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white mx-auto shadow-md mb-3">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {t('app.name')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isRTL ? 'موبائل اسیسریز شاپ مینیجر • پاکستان' : 'Mobile Accessories Shop Management System'}
          </p>
        </div>

        {authError && (
          <div
            onClick={clearAuthError}
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center cursor-pointer"
          >
            {authError}
          </div>
        )}

        {/* Private Shop Account Info */}
        <div className="mb-5 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isRTL
                ? 'آپ کی دکان کا محفوظ اور ذاتی اکاؤنٹ'
                : 'Private & Secured Shop Account'}
            </span>
          </div>
          <p className="text-[11px] text-emerald-800 leading-relaxed">
            {isRTL
              ? 'اپنے گوگل اکاؤنٹ سے سائن ان کریں۔ آپ کا اسٹاک، انوائسز، گاہک اور ادھار کھاتہ صرف آپ کے اکاؤنٹ میں محفوظ رہے گا۔'
              : 'Sign in with your Google account to access your private shop inventory, invoices, customer Udhaar ledger, and reports across devices.'}
          </p>
        </div>

        {/* Google Sign-In Button */}
        <button
          type="button"
          disabled={isSigningIn}
          onClick={signInWithGoogle}
          className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-98 flex items-center justify-center gap-3"
        >
          {isSigningIn ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              <span>{isRTL ? 'سائن ان ہو رہا ہے...' : 'Signing in...'}</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.04 14.02A7.19 7.19 0 0 1 4.66 12c0-.7.13-1.38.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4.01-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 6.84l4.01 3.14c.98-2.94 3.72-5.23 6.96-5.23Z"
                />
              </svg>
              <span>{isRTL ? 'گوگل کے ساتھ سائن ان کریں' : 'Continue with Google'}</span>
            </>
          )}
        </button>

        <div className="mt-3">
          <PWAInstallButton variant="card" />
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Lock className="w-3.5 h-3.5" />
          <span>{isRTL ? 'محفوظ کلاؤڈ آتھنٹیکیشن' : 'Protected by Account Authentication'}</span>
        </div>
      </div>

      <div className="mt-4 text-center text-slate-500 text-xs">
        Mobile Accessories Shop Management System
      </div>
    </div>
  );
};
