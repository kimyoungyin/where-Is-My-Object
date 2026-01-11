'use client';

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import type { LocationHistory } from '@/lib/types';
import { getRelativeTime } from '@/lib/time';

interface HistoryAccordionProps {
    history: LocationHistory[];
}

export function HistoryAccordion({ history }: HistoryAccordionProps) {
    if (history.length === 0) return null;

    return (
        <Accordion
            type="single"
            collapsible
            className="border-t border-border pt-2"
        >
            <AccordionItem value="history" className="border-none">
                <AccordionTrigger className="py-2 text-sm text-muted-foreground hover:text-foreground hover:no-underline">
                    이전 기록 ({history.length}개)
                </AccordionTrigger>
                <AccordionContent>
                    <ul className="space-y-2">
                        {history.map(item => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between text-sm"
                            >
                                <span className="text-foreground">
                                    {item.location}
                                </span>
                                <span className="text-muted-foreground">
                                    {getRelativeTime(item.updatedAt)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
