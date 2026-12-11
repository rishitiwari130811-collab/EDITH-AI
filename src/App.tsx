/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { OfficerProvider, useOfficer } from './context/OfficerContext';
import { AppHeader } from './components/design-system/AppHeader';
import { BottomNavigation } from './components/design-system/BottomNavigation';
import { BoxBreathingModal } from './components/BoxBreathingModal';
import { GenerateMockModal } from './components/GenerateMockModal';
import { NdaImportModal } from './components/NdaImportModal';
import { MemoryManagementModal } from './components/MemoryManagementModal';
import { StudyLibraryModal } from './components/StudyLibraryModal';
import { CoachingNotesUploadModal } from './components/CoachingNotesUploadModal';
import { EdithOverlay } from './components/edith/EdithOverlay';

import { MissionControlView } from './components/views/MissionControlView';
import { AcademyView } from './components/views/AcademyView';
import { PracticeLabView } from './components/views/PracticeLabView';
import { PlannerView } from './components/views/PlannerView';
import { FitnessView } from './components/views/FitnessView';
import { MistakeVaultView } from './components/views/MistakeVaultView';
import { OfficialHQView } from './components/views/OfficialHQView';
import { CreativeStudioView } from './components/views/CreativeStudioView';
import { SettingsView } from './components/views/SettingsView';
import { OperationApexView } from './components/views/OperationApexView';
import { OperationIronMindView } from './components/views/OperationIronMindView';
import { FloatingMissionLauncher } from './components/design-system/FloatingMissionLauncher';
import { FloatingUploadNotesButton } from './components/design-system/FloatingUploadNotesButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { EdithFloatingCompanion } from './components/edith/EdithFloatingCompanion';

const MainContent: React.FC = () => {
  const { activeTab, profile, setActiveTab } = useOfficer();

  // Sync background colors with theme
  useEffect(() => {
    if (profile.theme === 'cockpit_red') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#0C0606';
      document.body.style.color = '#F5CACA';
    } else if (profile.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#19171E';
      document.body.style.color = '#F1F5F9';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#E9E2FF';
      document.body.style.color = '#211F28';
    }
  }, [profile.theme]);

  const isCockpit = profile.theme === 'cockpit_red';
  const isDark = profile.theme === 'dark';

  return (
    <div
      className={`min-h-screen font-sans antialiased selection:bg-[#B9A4F5] selection:text-[#211F28] relative overflow-x-hidden transition-colors duration-300 ${
        isCockpit
          ? 'bg-[#0C0606] text-[#F5CACA]'
          : isDark
          ? 'bg-[#12131A] text-[#F1F5F9]'
          : 'bg-[#F4F1FC] text-[#211F28]'
      }`}
    >
      {/* Subtle, high-craft ambient light field */}
      {!isCockpit && !isDark && (
        <>
          <div className="fixed top-[-10%] left-[8%] w-[560px] h-[560px] pointer-events-none bg-[radial-gradient(circle_at_center,rgba(216,206,248,0.45),transparent_70%)] z-0 rounded-full blur-3xl" />
          <div className="fixed top-[18%] right-[-6%] w-[520px] h-[520px] pointer-events-none bg-[radial-gradient(circle_at_center,rgba(207,243,231,0.42),transparent_70%)] z-0 rounded-full blur-3xl" />
          <div className="fixed bottom-[8%] right-[12%] w-[480px] h-[480px] pointer-events-none bg-[radial-gradient(circle_at_center,rgba(245,181,223,0.32),transparent_70%)] z-0 rounded-full blur-3xl" />
        </>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        <AppHeader
          onOpenSettings={() => setActiveTab('settings')}
          onOpenFocus={() => setActiveTab('study_planner')}
        />
        <OfflineIndicator />

        <div className="flex-1 mx-auto w-full max-w-md md:max-w-3xl lg:max-w-6xl xl:max-w-7xl px-3 sm:px-6 py-4 sm:py-6">
          <main className="w-full">
            <div key={activeTab} className="animate-fade-in">
              {activeTab === 'mission_control' && <MissionControlView />}
              {activeTab === 'ai_academy' && <AcademyView />}
              {activeTab === 'practice_lab' && <PracticeLabView />}
              {activeTab === 'study_planner' && <PlannerView />}
              {activeTab === 'fitness_tracker' && <FitnessView />}
              {activeTab === 'revision_vault' && <MistakeVaultView />}
              {activeTab === 'official_hq' && <OfficialHQView />}
              {activeTab === 'creative_studio' && <CreativeStudioView />}
              {activeTab === 'operation_apex' && <OperationApexView />}
              {activeTab === 'operation_iron_mind' && <OperationIronMindView />}
              {activeTab === 'settings' && <SettingsView />}
            </div>
          </main>
        </div>

        <FloatingUploadNotesButton />
        <FloatingMissionLauncher />
        <BottomNavigation />
        <EdithOverlay />
        <BoxBreathingModal />
        <GenerateMockModal />
        <NdaImportModal />
        <MemoryManagementModal />
        <StudyLibraryModal />
        <CoachingNotesUploadModal />
      </div>
      <EdithFloatingCompanion />
    </div>
  );
};

export default function App() {
  return (
    <OfficerProvider>
      <MainContent />
    </OfficerProvider>
  );
}
