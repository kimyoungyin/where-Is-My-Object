'use client';

import type React from 'react';

import { cn } from '@/lib/utils';
import { getRelativeTime } from '@/lib/time';

interface MessageBubbleProps {
    type: 'user' | 'system';
    content: string;
    timestamp: Date;
    children?: React.ReactNode;
}

export function MessageBubble({
    type,
    content,
    timestamp,
    children,
}: MessageBubbleProps) {
    const isUser = type === 'user';

    return (
        <div
            className={cn(
                'flex w-full flex-col gap-1',
                isUser ? 'items-end' : 'items-start'
            )}
            role="listitem"
            aria-label={`${isUser ? '사용자' : '시스템'} 메시지: ${content}`}
        >
            <div
                className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                    isUser
                        ? 'rounded-br-md bg-foreground text-background'
                        : 'rounded-bl-md bg-muted text-foreground'
                )}
            >
                {content}
            </div>
            {children}
            <span className="px-1 text-xs text-muted-foreground">
                {getRelativeTime(timestamp)}
            </span>
        </div>
    );
}
