'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Package, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = [
    { href: '/chat', label: '채팅', icon: MessageSquare },
    { href: '/items', label: '물건', icon: Package },
    { href: '/settings', label: '설정', icon: Settings },
];

export function BottomTabs() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background">
            <div className="mx-auto flex h-16 max-w-lg items-center justify-around">
                {tabs.map(({ href, label, icon: Icon }) => {
                    const isActive =
                        pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                'flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors',
                                isActive
                                    ? 'text-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                            <span>{label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
