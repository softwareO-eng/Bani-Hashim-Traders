import {createRoot} from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import type { BeforeInstallPromptEvent } from './hooks/usePWAInstall.ts';
import './index.css';

(window as unknown as { __APP_BOOTED__?: boolean }).__APP_BOOTED__ = true;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__deferredPWAInstallPrompt = e as BeforeInstallPromptEvent;
});

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
