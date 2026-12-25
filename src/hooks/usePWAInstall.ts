import { useCallback, useEffect, useState } from 'react';
import {
  classifyDeviceEnvironment,
  type DeviceEnvironmentSnapshot,
} from '../core/personalDeviceKit';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function readBrowserEnvironment(): DeviceEnvironmentSnapshot {
  if (typeof window === 'undefined') {
    return classifyDeviceEnvironment({ userAgent: '' });
  }
  return classifyDeviceEnvironment({
    userAgent: window.navigator.userAgent,
    platform: window.navigator.platform,
    maxTouchPoints: window.navigator.maxTouchPoints,
    protocol: window.location.protocol,
    hostname: window.location.hostname,
    origin: window.location.origin,
    isSecureContext: window.isSecureContext,
    standaloneMatch: window.matchMedia?.('(display-mode: standalone)').matches ?? false,
    navigatorStandalone: (window.navigator as unknown as { standalone?: boolean }).standalone === true,
    hasServiceWorker: 'serviceWorker' in window.navigator,
    hasMediaDevices: Boolean(window.navigator.mediaDevices?.getUserMedia),
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [env, setEnv] = useState<DeviceEnvironmentSnapshot>(() => readBrowserEnvironment());
  const [isInstalled, setIsInstalled] = useState<boolean>(() => readBrowserEnvironment().isStandalonePWA);

  useEffect(() => {
    const sync = () => {
      const next = readBrowserEnvironment();
      setEnv(next);
      setIsInstalled(next.isStandalonePWA);
    };
    sync();

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('focus', sync);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('focus', sync);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === 'accepted';
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: env.isIOS,
    isIPad: env.isIPad,
    isIPhone: env.isIPhone,
    deviceEnv: env,
    install,
  };
}
