'use client';

import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface ComposerProps {
    onSend: (message: string) => void;
    disabled?: boolean;
    placeholder?: string;
    initialValue?: string;
}

export function Composer({
    onSend,
    disabled = false,
    placeholder = '메시지를 입력하세요...',
    initialValue = '',
}: ComposerProps) {
    const [value, setValue] = useState(initialValue);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Update value when initialValue changes (for preserving input on error)
    useEffect(() => {
        if (initialValue !== value) {
            setValue(initialValue);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialValue]);

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
        }
    }, [value]);

    const handleSend = () => {
        const trimmed = value.trim();
        if (trimmed && !disabled) {
            onSend(trimmed);
            setValue('');
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="sticky bottom-16 border-t border-border bg-background p-3">
            <div className="mx-auto flex max-w-3xl items-end gap-2">
                <Textarea
                    ref={textareaRef}
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="min-h-[44px] max-h-[120px] resize-none rounded-2xl"
                    rows={1}
                    aria-label="메시지 입력"
                />
                <Button
                    size="icon"
                    onClick={handleSend}
                    disabled={!value.trim() || disabled}
                    className="h-11 w-11 shrink-0 rounded-full"
                    aria-label="메시지 보내기"
                >
                    {disabled ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    ) : (
                        <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                </Button>
            </div>
        </div>
    );
}
