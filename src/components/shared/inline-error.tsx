'use client';

import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface InlineErrorProps {
    message: string;
    action?: {
        label: string;
        onClick: () => void;
        type?: 'retry' | 'rephrase' | 'select';
    };
    className?: string;
}

export function InlineError({ message, action, className }: InlineErrorProps) {
    return (
        <div
            className={cn(
                'flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3',
                className
            )}
            role="alert"
        >
            <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
                aria-hidden="true"
            />
            <div className="flex flex-1 flex-col gap-2">
                <p className="text-sm text-foreground">{message}</p>
                {action && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={action.onClick}
                        className="w-fit bg-transparent"
                    >
                        {action.type === 'retry' && (
                            <RotateCcw
                                className="mr-1.5 h-3 w-3"
                                aria-hidden="true"
                            />
                        )}
                        {action.label}
                    </Button>
                )}
            </div>
        </div>
    );
}
