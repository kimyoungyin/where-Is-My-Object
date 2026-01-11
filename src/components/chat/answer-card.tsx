'use client';

import { useState } from 'react';
import { AlertTriangle, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AnswerCardData } from '@/lib/types';
import { getRelativeTime, isStale } from '@/lib/time';
import { HistoryAccordion } from './history-accordion';
import { FeedbackButtons } from './feedback-buttons';

interface AnswerCardProps {
    data: AnswerCardData;
    onFeedback?: (isCorrect: boolean) => void;
}

export function AnswerCard({ data, onFeedback }: AnswerCardProps) {
    const [feedbackGiven, setFeedbackGiven] = useState<boolean | null>(null);
    const stale = data.isStale ?? isStale(data.updatedAt);

    const handleFeedback = (isCorrect: boolean) => {
        setFeedbackGiven(isCorrect);
        onFeedback?.(isCorrect);
    };

    return (
        <Card className="mt-2 max-w-[85%] border-border bg-card">
            <CardContent className="space-y-3 p-4">
                {/* Item name */}
                <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                        {data.itemName}
                    </span>
                    {stale && (
                        <Badge
                            variant="outline"
                            className="gap-1 border-warning text-warning-foreground bg-warning/10"
                        >
                            <AlertTriangle
                                className="h-3 w-3"
                                aria-hidden="true"
                            />
                            <span>오래됨</span>
                        </Badge>
                    )}
                </div>

                {/* Current location - prominently displayed */}
                <div
                    className="flex items-start gap-2"
                    role="group"
                    aria-label="현재 위치"
                >
                    <MapPin
                        className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                        aria-hidden="true"
                    />
                    <div>
                        <p className="text-lg font-bold text-foreground">
                            {data.currentLocation}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {getRelativeTime(data.updatedAt)}에 업데이트됨
                        </p>
                    </div>
                </div>

                {/* Stale warning message */}
                {stale && (
                    <p className="text-sm text-muted-foreground">
                        오래된 정보예요. 현재 위치가 맞는지 확인해 주세요.
                    </p>
                )}

                {/* Location history */}
                {data.history.length > 1 && (
                    <HistoryAccordion history={data.history.slice(1)} />
                )}

                {/* Feedback buttons */}
                <FeedbackButtons
                    feedbackGiven={feedbackGiven}
                    onFeedback={handleFeedback}
                />
            </CardContent>
        </Card>
    );
}
