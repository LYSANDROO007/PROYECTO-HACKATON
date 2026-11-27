import React from 'react';
import { SmartAssistantFab } from '../common/SmartAssistantFab';
import { ToastContainer } from '../common/ToastContainer';
import { VoiceModal } from '../voice/VoiceModal';
import { BottomNav } from './BottomNav';
import { ConnectivityBanner } from './ConnectivityBanner';

interface AppShellProps {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  hideBottomNav = false,
}) => {
  return (
    <div className="min-h-dvh w-full bg-[#ECE9F2] dark:bg-[#07050A]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-surface-light text-ink-primary shadow-2xl dark:bg-surface-dark dark:text-ink-dark-primary">
        <ConnectivityBanner />
        <ToastContainer />
        <main className="flex-1 pb-20">{children}</main>
        <SmartAssistantFab />
        {!hideBottomNav && <BottomNav />}
        <VoiceModal />
      </div>
    </div>
  );
};
