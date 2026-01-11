'use client';

import type { ClarificationOption } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface ClarificationChipsProps {
    options: ClarificationOption[];
    onSelect: (option: ClarificationOption) => void;
}

export function ClarificationChips({
    options,
    onSelect,
}: ClarificationChipsProps) {
    return (
        <div className="mt-2 max-w-[85%]">
            <p className="mb-2 text-sm text-muted-foreground">
                어떤 물건을 찾으세요? 아래에서 선택하거나 이름을 입력해 주세요.
            </p>
            <div
                className="flex flex-wrap gap-2"
                role="listbox"
                aria-label="물건 선택"
            >
                {options.map(option => (
                    <Button
                        key={option.id}
                        variant="outline"
                        size="sm"
                        onClick={() => onSelect(option)}
                        className="rounded-full"
                        role="option"
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
