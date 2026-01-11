'use client';

import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FeedbackButtonsProps {
    feedbackGiven: boolean | null;
    onFeedback: (isCorrect: boolean) => void;
}

export function FeedbackButtons({
    feedbackGiven,
    onFeedback,
}: FeedbackButtonsProps) {
    if (feedbackGiven !== null) {
        return (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>피드백 감사합니다!</span>
                {feedbackGiven ? (
                    <Check
                        className="h-4 w-4 text-success"
                        aria-hidden="true"
                    />
                ) : (
                    <X
                        className="h-4 w-4 text-destructive"
                        aria-hidden="true"
                    />
                )}
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">맞나요?</span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onFeedback(true)}
                className={cn('gap-1')}
                aria-label="예, 정확해요"
            >
                <Check className="h-3 w-3" aria-hidden="true" />예
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => onFeedback(false)}
                className="gap-1"
                aria-label="아니요, 틀렸어요"
            >
                <X className="h-3 w-3" aria-hidden="true" />
                아니요
            </Button>
        </div>
    );
}
