import { useState, useEffect, useRef } from 'react';
import { X, Download, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';

export function InstallBanner() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Check if already dismissed in this session
    if (sessionStorage.getItem('install-banner-dismissed')) return;

    // Capture PWA install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler as EventListener);

    // Show banner after a short delay so the page has loaded
    const showTimer = setTimeout(() => setVisible(true), 1200);

    // Auto-dismiss after 8 seconds
    timerRef.current = setTimeout(() => dismiss(), 9200);

    return () => {
      clearTimeout(showTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener('beforeinstallprompt', handler as EventListener);
    };
  }, []);

  const dismiss = () => {
    setLeaving(true);
    sessionStorage.setItem('install-banner-dismissed', '1');
    setTimeout(() => setVisible(false), 350);
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') dismiss();
    } else {
      // Fallback: show browser install instructions
      dismiss();
    }
  };

  if (!visible) return null;

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-[100] flex items-center justify-between gap-3 px-4 py-2.5 transition-all duration-350",
        leaving ? "opacity-0 -translate-y-full" : "opacity-100 translate-y-0"
      )}
      style={{
        background: 'linear-gradient(90deg, hsl(262, 83%, 20%) 0%, hsl(220, 70%, 18%) 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Icon + text */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="shrink-0 w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
          <Smartphone className="w-4 h-4 text-white/90" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white leading-tight">Install Flydoubt App</p>
          <p className="text-xs text-white/55 leading-tight hidden sm:block">Get instant access — faster, offline-ready</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleInstall}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[hsl(262,83%,35%)] text-xs font-bold hover:bg-white/90 transition-colors shadow-md"
        >
          <Download className="w-3.5 h-3.5" />
          Install
        </button>
        <button
          onClick={dismiss}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
