import React, { useEffect } from 'react';
import { FiaBottomBar, FiaTopHeader } from './components/CommonComponents';
import { OfflineIndicator } from './components/PWAInstallButton';
import { AdminPanelScreen } from './screens/AdminPanelScreen';
import { BaithulMaalScreen } from './screens/BaithulMaalScreen';
import { ElectionHubScreen } from './screens/ElectionHubScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LeadsHubScreen } from './screens/LeadsHubScreen';
import { NotesHubScreen } from './screens/NotesHubScreen';
import { StudentLoginScreen } from './screens/StudentLoginScreen';
import { UtilitiesScreen } from './screens/UtilitiesScreen';
import { useFia } from './store/FiaContext';

export const App: React.FC = () => {
  const {
    language,
    strings,
    portalSettings,
    loggedInRegNo,
    activeTab,
    secondaryDestination,
    feedbackMessage,
    isGoogleAdmin,
    isAdminUnlocked,
    selectTab,
    toggleLanguage,
    openSecondary,
    logoutStudent,
    clearFeedback,
  } = useFia();

  useEffect(() => {
    document.title = `${portalSettings.brandWordmark} – ${portalSettings.universityNameEn}`;
    const resolvedIcon = portalSettings.logoDataUrl.startsWith('/')
      ? `${import.meta.env.BASE_URL}${portalSettings.logoDataUrl.slice(1)}`
      : portalSettings.logoDataUrl;
    const iconLink = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (iconLink && resolvedIcon) {
      iconLink.href = resolvedIcon;
    }
  }, [portalSettings]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => clearFeedback(), 3500);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage, clearFeedback]);

  const toastBanner = feedbackMessage ? (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#022C22] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FDE68A] shadow-lg border border-[#F59E0B]/40"
    >
      {feedbackMessage}
    </div>
  ) : null;

  if (secondaryDestination === 'ADMIN_PANEL' && isGoogleAdmin) {
    return (
      <>
        <AdminPanelScreen />
        <OfflineIndicator />
        {toastBanner}
      </>
    );
  }

  if (loggedInRegNo === null) {
    return (
      <>
        <StudentLoginScreen />
        <OfflineIndicator />
        {toastBanner}
      </>
    );
  }

  if (secondaryDestination === 'UTILITIES') {
    return (
      <>
        <UtilitiesScreen />
        <OfflineIndicator />
        {toastBanner}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      <FiaTopHeader
        language={language}
        strings={strings}
        portalSettings={portalSettings}
        loggedInRegNo={loggedInRegNo}
        activeTab={activeTab}
        onSelectTab={selectTab}
        onToggleLanguage={toggleLanguage}
        onOpenUtilities={() => openSecondary('UTILITIES')}
        onOpenAdmin={() => openSecondary('ADMIN_PANEL')}
        onLogoutStudent={logoutStudent}
        isGoogleAdmin={isGoogleAdmin}
        isAdminUnlocked={isAdminUnlocked}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 md:pb-10 sm:px-6">
        {activeTab === 'HOME' && <HomeScreen />}
        {activeTab === 'LEADS' && <LeadsHubScreen />}
        {activeTab === 'NOTES' && <NotesHubScreen />}
        {activeTab === 'BAITHUL_MAAL' && <BaithulMaalScreen />}
        {activeTab === 'ELECTION' && <ElectionHubScreen />}
      </main>

      <FiaBottomBar
        activeTab={activeTab}
        strings={strings}
        onSelectTab={selectTab}
      />

      <OfflineIndicator />
      {toastBanner}
    </div>
  );
};

export default App;
