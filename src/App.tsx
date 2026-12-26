/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AndroidFrame } from './components/AndroidFrame';
import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar } from './components/BottomNavBar';
import { ConverterScreen } from './components/ConverterScreen';
import { ValuationScreen } from './components/ValuationScreen';
import { BudgetScreen } from './components/BudgetScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { Toast } from './components/Toast';
import { ResultModal } from './components/ResultModal';
import { DownloadModal } from './components/DownloadModal';

function MainContent() {
  const { activeTab, showToast, language } = useApp();
  const [resetKey, setResetKey] = useState<number>(0);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const handleResetCurrentScreen = () => {
    setResetKey((prev) => prev + 1);
    showToast(language === 'ne' ? 'स्क्रिन रिसेट गरियो' : 'Screen reset', 'info');
  };

  return (
    <AndroidFrame>
      {/* Material 3 Top App Bar */}
      <TopAppBar
        onReset={handleResetCurrentScreen}
        showReset={activeTab === 'converter' || activeTab === 'valuation' || activeTab === 'budget'}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />

      {/* Screen Views */}
      <main className="flex-1 w-full" key={resetKey}>
        {activeTab === 'converter' && <ConverterScreen />}
        {activeTab === 'valuation' && <ValuationScreen />}
        {activeTab === 'budget' && <BudgetScreen />}
        {activeTab === 'history' && <HistoryScreen />}
        {activeTab === 'settings' && <SettingsScreen onOpenDownload={() => setDownloadModalOpen(true)} />}
      </main>

      {/* Material 3 Bottom Navigation Bar */}
      <BottomNavBar />

      {/* Global Toast / Snackbar */}
      <Toast />

      {/* Results / Receipt Modal */}
      <ResultModal />

      {/* Download / APK Modal */}
      <DownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />
    </AndroidFrame>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
