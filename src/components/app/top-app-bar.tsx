'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Package } from 'lucide-react';

const titles: Record<string, string> = {
    '/chat': '채팅',
    '/items': '물건 목록',
    '/settings': '설정',
};

export function TopAppBar() {
    const pathname = usePathname();

    // Get title based on current path
    const getTitle = () => {
        if (pathname.startsWith('/items/') && pathname !== '/items') {
            return '물건 상세';
        }
        return titles[pathname] || 'Where Is My Object';
    };

    return (
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background px-4">
            <h1 className="text-lg font-semibold text-foreground">
                {getTitle()}
            </h1>
            {pathname === '/chat' && (
                <Link
                    href="/items"
                    className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="물건 목록 보기"
                >
                    <Package className="h-4 w-4" />
                    <span className="sr-only md:not-sr-only">목록</span>
                </Link>
            )}
        </header>
    );
}
