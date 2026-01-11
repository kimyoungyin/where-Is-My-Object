import type React from 'react';
import { TopAppBar } from '@/components/app/top-app-bar';
import { BottomTabs } from '@/components/app/bottom-tabs';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-dvh flex-col">
            <TopAppBar />
            <main className="flex flex-1 flex-col pb-16">{children}</main>
            <BottomTabs />
        </div>
    );
}
