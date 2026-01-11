'use client';

import { useEffect, useRef } from 'react';
import type { Message, ClarificationOption } from '@/lib/types';
import { MessageBubble } from './message-bubble';
import { AnswerCard } from './answer-card';
import { ClarificationChips } from './clarification-chips';
import { InlineError } from '@/components/shared/inline-error';

interface MessageListProps {
    messages: Message[];
    onFeedback?: (messageId: string, isCorrect: boolean) => void;
    onClarificationSelect?: (option: ClarificationOption) => void;
    onRetry?: (messageId: string) => void;
}

export function MessageList({
    messages,
    onFeedback,
    onClarificationSelect,
    onRetry,
}: MessageListProps) {
    const listRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom when messages change
    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div
            ref={listRef}
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-4"
            role="list"
            aria-label="메시지 목록"
        >
            {messages.map(message => (
                <div key={message.id} className="flex flex-col gap-1">
                    <MessageBubble
                        type={message.type}
                        content={message.content}
                        timestamp={message.timestamp}
                    >
                        {/* Answer card */}
                        {message.answerCard && (
                            <AnswerCard
                                data={message.answerCard}
                                onFeedback={isCorrect =>
                                    onFeedback?.(message.id, isCorrect)
                                }
                            />
                        )}

                        {/* Clarification chips */}
                        {message.clarificationOptions &&
                            onClarificationSelect && (
                                <ClarificationChips
                                    options={message.clarificationOptions}
                                    onSelect={onClarificationSelect}
                                />
                            )}
                    </MessageBubble>

                    {/* Error message with retry */}
                    {message.isError && (
                        <InlineError
                            message={message.content}
                            action={
                                message.errorAction
                                    ? {
                                          label:
                                              message.errorAction === 'retry'
                                                  ? '다시 시도'
                                                  : '다시 입력',
                                          onClick: () => onRetry?.(message.id),
                                          type: message.errorAction,
                                      }
                                    : undefined
                            }
                            className="mt-2 max-w-[85%]"
                        />
                    )}
                </div>
            ))}
        </div>
    );
}
