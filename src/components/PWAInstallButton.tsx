import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useFia } from '../store/FiaContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { language } = useFia();
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = language === 'ta' ? 'App பதிவிறக்க' : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard might be restricted in some embedded contexts
    }
  };

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : '';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid="pwa_install_button"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#F59E0B]/70 bg-[#F59E0B] px-3 text-xs font-bold text-[#022C22] shadow-xs hover:bg-[#FBBF24] transition-colors whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-xl space-y-4 text-[#111827]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#064E3B]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#064E3B]">
                    {language === 'ta'
                      ? 'FIA 22/23 App-ஆக நிறுவ (Install)'
                      : 'Install FIA 22/23 as App'}
                  </h3>
                  <p className="text-[11px] text-[#6B7280]">
                    {isInIframe
                      ? language === 'ta'
                        ? 'முதலில் Chrome-இல் திறக்கவும்'
                        : 'Open directly in Chrome browser'
                      : isIOS
                        ? 'iPhone / iPad Safari'
                        : 'Google Chrome / Edge'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F1EC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInIframe ? (
              <div className="space-y-3">
                <p className="rounded-xl bg-[#FEF3C7] p-3 text-xs leading-relaxed text-[#92400E]">
                  {language === 'ta'
                    ? 'நீங்கள் இப்போது Preview box-க்குள் இருப்பதால் App Install பொத்தான் வேலை செய்யாது. கீழே உள்ள பொத்தானால் நேரடியாக Chrome-இல் திறந்தால் App-ஆக பதிவிறக்கலாம்.'
                    : 'App installation is disabled inside an embedded preview frame. Open this page directly in Google Chrome first, then tap Install App or Chrome Menu (⋮) → Add to Home screen.'}
                </p>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>
                    {language === 'ta'
                      ? 'நேரடியாக Chrome-இல் திறக்கவும்'
                      : 'Open Directly in Browser'}
                  </span>
                </a>
              </div>
            ) : isIOS ? (
              <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-[#374151]">
                <li>
                  {language === 'ta'
                    ? 'கீழே உள்ள Safari Share (↑) button-ஐ தட்டவும்.'
                    : 'Tap the Share icon in the Safari toolbar.'}
                </li>
                <li>
                  {language === 'ta'
                    ? '"Add to Home Screen" என்பதைத் தேர்வு செய்து Add தட்டவும்.'
                    : 'Scroll down and tap "Add to Home Screen", then tap Add.'}
                </li>
              </ol>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-[#4B5563]">
                  {language === 'ta'
                    ? 'இது Chrome வழியாக உங்கள் Phone திரையில் நேரடி App-ஆக சேமிக்கப்படும் (தனி APK தேவையில்லை):'
                    : 'This installs straight from Google Chrome onto your home screen (no separate APK needed):'}
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs leading-relaxed text-[#374151]">
                  <li>
                    {language === 'ta'
                      ? 'WhatsApp/Telegram உள் browser-இல் திறந்திருந்தால் முதலில் Chrome-இல் open செய்யவும்.'
                      : 'Make sure you opened the link in Google Chrome (not an in-app browser).'}
                  </li>
                  <li>
                    {language === 'ta'
                      ? 'Chrome-இன் மேல் வலது மூலையில் உள்ள ⋮ (3 புள்ளி Menu)-ஐ தட்டவும்.'
                      : 'Tap the ⋮ menu button at the top-right of Chrome.'}
                  </li>
                  <li>
                    {language === 'ta'
                      ? '"Add to Home screen" → "Install" என்பதைத் தட்டவும்.'
                      : 'Tap "Add to Home screen" → "Install" to add FIA 22/23 as an app.'}
                  </li>
                </ol>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] py-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] transition-colors"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#4B5563]" />
                )}
                <span>
                  {copied
                    ? language === 'ta'
                      ? 'நகலெடுக்கப்பட்டது'
                      : 'Copied!'
                    : language === 'ta'
                      ? 'Link நகலெடு'
                      : 'Copy Link'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 rounded-xl bg-[#064E3B] py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition-colors"
              >
                {language === 'ta' ? 'சரி, மூடு' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { language } = useFia();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#F59E0B]/60 bg-[#022C22] px-3 py-1.5 text-xs font-semibold text-[#FDE68A] shadow-lg">
      <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
      <span>
        {language === 'ta'
          ? 'Offline நிலை — சேமித்த தகவல்கள் காட்டப்படுகின்றன'
          : 'Offline Mode — Cached data active'}
      </span>
    </div>
  );
};
