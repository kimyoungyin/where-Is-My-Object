'use client';

import Link from 'next/link';
import { ChevronRight, AlertTriangle } from 'lucide-react';
import type { Item } from '@/lib/types';
import { getRelativeTime, isStale } from '@/lib/time';
import { cn } from '@/lib/utils';

interface ItemListRowProps {
    item: Item;
}

export function ItemListRow({ item }: ItemListRowProps) {
    const stale = isStale(item.updatedAt);

    return (
        <Link
            href={`/items/${item.id}`}
            className={cn(
                'flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors',
                'hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
            aria-label={`${item.name} - ${item.currentLocation}`}
        >
            <div className="flex-1 space-y-1 overflow-hidden">
                <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                        {item.name}
                    </span>
                    {stale && (
                        <AlertTriangle
                            className="h-4 w-4 shrink-0 text-warning"
                            aria-label="오래된 정보"
                        />
                    )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                    {item.currentLocation}
                </p>
                <p className="text-xs text-muted-foreground">
                    {getRelativeTime(item.updatedAt)}
                </p>
            </div>
            <ChevronRight
                className="h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
            />
        </Link>
    );
}
