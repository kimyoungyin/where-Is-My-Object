'use client';

import { useState, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import type { Message, ClarificationOption, ChatState } from '@/lib/types';
import {
    mockMessages,
    mockClarificationOptions,
    mockItems,
    delay,
} from '@/lib/mock';
import { MessageList } from '@/components/chat/message-list';
import { Composer } from '@/components/chat/composer';
import { EmptyState } from '@/components/shared/empty-state';
import { toast } from 'sonner';

// Debug panel state options
type DebugState =
    | 'normal'
    | 'empty'
    | 'loading'
    | 'error'
    | 'clarify'
    | 'notfound'
    | 'stale';

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>(mockMessages);
    const [chatState, setChatState] = useState<ChatState>('success');
    const [preservedInput, setPreservedInput] = useState('');

    // Debug state for demo purposes
    const [debugState, setDebugState] = useState<DebugState>('normal');

    const handleSend = useCallback(
        async (content: string) => {
            // Prevent double-send
            if (chatState === 'sending' || chatState === 'loading') return;

            // Add user message
            const userMessage: Message = {
                id: `user-${Date.now()}`,
                type: 'user',
                content,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, userMessage]);
            setChatState('sending');
            setPreservedInput(content); // Preserve input for error recovery

            // Simulate API delay
            await delay(1500);

            // Handle based on debug state or normal flow
            if (debugState === 'error') {
                const errorMessage: Message = {
                    id: `error-${Date.now()}`,
                    type: 'system',
                    content:
                        '요청을 처리하지 못했어요. 짧게 다시 말씀해 주시겠어요?',
                    timestamp: new Date(),
                    isError: true,
                    errorAction: 'retry',
                };
                setMessages(prev => [...prev, errorMessage]);
                setChatState('error');
                return;
            }

            if (debugState === 'clarify') {
                const clarifyMessage: Message = {
                    id: `clarify-${Date.now()}`,
                    type: 'system',
                    content: '여러 물건이 검색됐어요.',
                    timestamp: new Date(),
                    clarificationOptions: mockClarificationOptions,
                };
                setMessages(prev => [...prev, clarifyMessage]);
                setChatState('clarify');
                return;
            }

            if (debugState === 'notfound') {
                const notFoundMessage: Message = {
                    id: `notfound-${Date.now()}`,
                    type: 'system',
                    content: `${content} 기록이 없어요. 지금 위치를 저장할까요?`,
                    timestamp: new Date(),
                };
                setMessages(prev => [...prev, notFoundMessage]);
                setChatState('success');
                return;
            }

            if (debugState === 'stale') {
                const staleItem =
                    mockItems.find(item => item.name === '여권') ||
                    mockItems[0];
                const staleMessage: Message = {
                    id: `stale-${Date.now()}`,
                    type: 'system',
                    content: `${staleItem.name} 위치를 찾았어요.`,
                    timestamp: new Date(),
                    answerCard: {
                        itemName: staleItem.name,
                        currentLocation: staleItem.currentLocation,
                        updatedAt: staleItem.updatedAt,
                        history: staleItem.history,
                        isStale: true,
                    },
                };
                setMessages(prev => [...prev, staleMessage]);
                setChatState('success');
                return;
            }

            // Normal success response
            const item = mockItems[0];
            const systemMessage: Message = {
                id: `system-${Date.now()}`,
                type: 'system',
                content: `${item.name}은(는) ${item.currentLocation}에 있어요.`,
                timestamp: new Date(),
                answerCard: {
                    itemName: item.name,
                    currentLocation: item.currentLocation,
                    updatedAt: item.updatedAt,
                    history: item.history,
                },
            };
            setMessages(prev => [...prev, systemMessage]);
            setChatState('success');
            setPreservedInput('');
        },
        [chatState, debugState]
    );

    const handleFeedback = useCallback(
        (messageId: string, isCorrect: boolean) => {
            toast.success(
                isCorrect
                    ? '정확했네요! 감사합니다.'
                    : '피드백 감사합니다. 더 잘할게요.'
            );
        },
        []
    );

    const handleClarificationSelect = useCallback(
        async (option: ClarificationOption) => {
            setChatState('sending');

            // Add selection as user message
            const selectMessage: Message = {
                id: `select-${Date.now()}`,
                type: 'user',
                content: option.label,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, selectMessage]);

            await delay(1000);

            // Find matching item
            const item =
                mockItems.find(i => i.name === option.label) || mockItems[0];
            const responseMessage: Message = {
                id: `response-${Date.now()}`,
                type: 'system',
                content: `${item.name} 위치를 찾았어요.`,
                timestamp: new Date(),
                answerCard: {
                    itemName: item.name,
                    currentLocation: item.currentLocation,
                    updatedAt: item.updatedAt,
                    history: item.history,
                },
            };
            setMessages(prev => [...prev, responseMessage]);
            setChatState('success');
        },
        []
    );

    const handleRetry = useCallback(() => {
        if (preservedInput) {
            // Remove error message
            setMessages(prev => prev.filter(m => !m.isError));
            setChatState('success');
            // Re-send with preserved input
            handleSend(preservedInput);
        }
    }, [preservedInput, handleSend]);

    const clearMessages = useCallback(() => {
        setMessages([]);
        setChatState('empty');
    }, []);

    const resetToNormal = useCallback(() => {
        setMessages(mockMessages);
        setChatState('success');
        setDebugState('normal');
    }, []);

    // Empty state
    if (messages.length === 0) {
        return (
            <div className="flex flex-1 flex-col">
                <EmptyState
                    icon={<MessageSquare className="h-8 w-8" />}
                    title="아직 대화가 없어요"
                    description="물건 위치를 저장하거나 찾아보세요"
                    className="flex-1"
                />
                <Composer
                    onSend={handleSend}
                    disabled={chatState === 'sending'}
                />

                {/* Debug panel */}
                <DebugPanel
                    debugState={debugState}
                    setDebugState={setDebugState}
                    onClear={clearMessages}
                    onReset={resetToNormal}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col">
            <MessageList
                messages={messages}
                onFeedback={handleFeedback}
                onClarificationSelect={handleClarificationSelect}
                onRetry={handleRetry}
            />
            <Composer
                onSend={handleSend}
                disabled={chatState === 'sending' || chatState === 'loading'}
                initialValue={chatState === 'error' ? preservedInput : ''}
            />

            {/* Debug panel */}
            <DebugPanel
                debugState={debugState}
                setDebugState={setDebugState}
                onClear={clearMessages}
                onReset={resetToNormal}
            />
        </div>
    );
}

// Debug panel component
function DebugPanel({
    debugState,
    setDebugState,
    onClear,
    onReset,
}: {
    debugState: DebugState;
    setDebugState: (state: DebugState) => void;
    onClear: () => void;
    onReset: () => void;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-20 right-4 z-50">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-md transition-colors hover:bg-muted/80"
            >
                Debug
            </button>

            {isOpen && (
                <div className="absolute bottom-10 right-0 w-48 rounded-lg border border-border bg-background p-3 shadow-lg">
                    <div className="mb-2 text-xs font-medium text-foreground">
                        다음 응답 시뮬레이션
                    </div>
                    <div className="flex flex-col gap-1">
                        {(
                            [
                                'normal',
                                'error',
                                'clarify',
                                'notfound',
                                'stale',
                            ] as DebugState[]
                        ).map(state => (
                            <button
                                key={state}
                                onClick={() => setDebugState(state)}
                                className={`rounded px-2 py-1 text-left text-xs transition-colors ${
                                    debugState === state
                                        ? 'bg-foreground text-background'
                                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                }`}
                            >
                                {state === 'normal' && '정상 응답'}
                                {state === 'error' && '에러 상태'}
                                {state === 'clarify' && '명확화 필요'}
                                {state === 'notfound' && '찾을 수 없음'}
                                {state === 'stale' && '오래된 정보'}
                            </button>
                        ))}
                    </div>
                    <hr className="my-2 border-border" />
                    <div className="flex flex-col gap-1">
                        <button
                            onClick={onClear}
                            className="rounded bg-muted px-2 py-1 text-left text-xs text-muted-foreground hover:bg-muted/80"
                        >
                            메시지 비우기
                        </button>
                        <button
                            onClick={onReset}
                            className="rounded bg-muted px-2 py-1 text-left text-xs text-muted-foreground hover:bg-muted/80"
                        >
                            초기 상태로
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
