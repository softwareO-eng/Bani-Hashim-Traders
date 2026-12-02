import React, { useState } from 'react';
import { Download, Smartphone, Share, MoreVertical, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../context/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'header' | 'menu' | 'card';
  onAction?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  onAction,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { isRTL } = useLanguage();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Suppress install prompt when already running in standalone installed mode
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      if (onAction) onAction();
      await install();
      return;
    }

    // Show guided installation modal (iOS Safari or manual Chrome Add to Home screen)
    setShowGuideModal(true);
  };

  const handleCloseGuide = () => {
    setShowGuideModal(false);
    if (onAction) onAction();
  };

  const renderGuideModal = () => {
    if (!showGuideModal) return null;

    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4"
        onClick={handleCloseGuide}
      >
        <div
          className="w-full max-w-sm rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 text-slate-900"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {isIOS
                    ? isRTL
                      ? 'آئی فون / آئی پیڈ پر انسٹال کریں'
                      : 'Install on iPhone / iPad'
                    : isRTL
                    ? 'موبائل ایپ انسٹال کریں'
                    : 'Install Mobile App'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isRTL ? 'ہوم اسکرین پر ایپ آئیکن شامل کریں' : 'Add PakMobile POS to your Home Screen'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseGuide}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isIOS ? (
            <div className="space-y-2.5 text-xs text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="flex items-center gap-1 flex-wrap">
                  {isRTL ? 'سفاری براؤزر میں نیچے' : 'Tap the'}{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-200 rounded font-semibold text-slate-900">
                    <Share className="w-3.5 h-3.5 text-blue-600" />
                    {isRTL ? 'شیئر' : 'Share'}
                  </span>{' '}
                  {isRTL ? 'بٹن دبائیں۔' : 'button in Safari toolbar.'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="flex items-center gap-1 flex-wrap">
                  {isRTL ? 'نیچے اسکرول کر کے' : 'Scroll down and tap'}{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-200 rounded font-semibold text-slate-900">
                    <PlusSquare className="w-3.5 h-3.5 text-emerald-600" />
                    {isRTL ? 'Add to Home Screen' : 'Add to Home Screen'}
                  </span>
                  {isRTL ? ' پر کلک کریں۔' : '.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 text-xs text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p>
                  {isRTL
                    ? 'اگر آپ پریویو کے اندر ہیں تو پہلے اس لنک کو براہ راست Chrome میں کھولیں۔'
                    : 'Open the live app URL directly in Google Chrome on Android (not inside a preview frame).'}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="flex items-center gap-1 flex-wrap">
                  {isRTL ? 'کروم مینیو' : 'Tap Chrome menu'}{' '}
                  <span className="inline-flex items-center px-1 py-0.5 bg-white border border-slate-200 rounded font-semibold text-slate-900">
                    <MoreVertical className="w-3.5 h-3.5" />
                  </span>{' '}
                  {isRTL
                    ? 'دبائیں اور "Install app" یا "Add to Home screen" منتخب کریں۔'
                    : 'and tap "Install app" or "Add to Home screen".'}
                </p>
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isRTL
                ? 'انسٹال ہونے کے بعد ایپ آف لائن بھی کام کرے گی۔'
                : 'Works full-screen like a native app with offline support.'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCloseGuide}
            className="mt-4 w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-bold text-white transition-colors"
          >
            {isRTL ? 'بند کریں' : 'Got it'}
          </button>
        </div>
      </div>
    );
  };

  if (variant === 'menu') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full px-3 py-2 text-start text-xs text-emerald-700 font-bold hover:bg-emerald-50 flex items-center gap-2"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>{isRTL ? 'موبائل ایپ انسٹال کریں' : 'Install Mobile App'}</span>
        </button>
        {renderGuideModal()}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>
            {isInstallable
              ? isRTL
                ? 'موبائل پر ایپ انسٹال کریں'
                : 'Install Mobile App'
              : isIOS
              ? isRTL
                ? 'آئی فون پر ایپ انسٹال کریں'
                : 'Install on iPhone / iPad'
              : isRTL
              ? 'فون پر ایپ انسٹال کرنے کا طریقہ'
              : 'Install App on Phone'}
          </span>
        </button>
        {renderGuideModal()}
      </>
    );
  }

  // Header button: always visible when Chromium install prompt is ready or on iOS,
  // and cleanly suppressed when installed.
  if (!isInstallable && !isIOS) {
    return renderGuideModal();
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-all active:scale-95"
        title={isRTL ? 'ایپ انسٹال کریں' : 'Install App'}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden xs:inline sm:inline">
          {isIOS
            ? isRTL
              ? 'انسٹال (iOS)'
              : 'Install iOS'
            : isRTL
            ? 'انسٹال ایپ'
            : 'Install App'}
        </span>
      </button>
      {renderGuideModal()}
    </>
  );
};
