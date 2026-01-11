import type { Item, Message, ClarificationOption } from './types';

// Helper to create dates relative to now
const daysAgo = (days: number): Date => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
};

const hoursAgo = (hours: number): Date => {
    const date = new Date();
    date.setHours(date.getHours() - hours);
    return date;
};

const minutesAgo = (minutes: number): Date => {
    const date = new Date();
    date.setMinutes(date.getMinutes() - minutes);
    return date;
};

export const mockItems: Item[] = [
    {
        id: '1',
        name: '안경',
        currentLocation: '거실 테이블 위',
        updatedAt: minutesAgo(5),
        history: [
            { id: '1-1', location: '거실 테이블 위', updatedAt: minutesAgo(5) },
            { id: '1-2', location: '침실 협탁', updatedAt: daysAgo(2) },
            { id: '1-3', location: '서재 책상', updatedAt: daysAgo(7) },
        ],
    },
    {
        id: '2',
        name: '지갑',
        currentLocation: '현관 신발장 위',
        updatedAt: hoursAgo(3),
        history: [
            { id: '2-1', location: '현관 신발장 위', updatedAt: hoursAgo(3) },
            { id: '2-2', location: '침실 서랍', updatedAt: daysAgo(1) },
        ],
    },
    {
        id: '3',
        name: '리모컨',
        currentLocation: '소파 쿠션 사이',
        updatedAt: daysAgo(1),
        history: [
            { id: '3-1', location: '소파 쿠션 사이', updatedAt: daysAgo(1) },
            { id: '3-2', location: 'TV 받침대', updatedAt: daysAgo(5) },
        ],
    },
    {
        id: '4',
        name: '여권',
        currentLocation: '서재 서랍장 2번째 칸',
        updatedAt: daysAgo(100), // Stale item
        history: [
            {
                id: '4-1',
                location: '서재 서랍장 2번째 칸',
                updatedAt: daysAgo(100),
            },
        ],
    },
    {
        id: '5',
        name: '충전기',
        currentLocation: '침실 협탁 서랍',
        updatedAt: hoursAgo(12),
        history: [
            { id: '5-1', location: '침실 협탁 서랍', updatedAt: hoursAgo(12) },
            { id: '5-2', location: '거실 콘센트 옆', updatedAt: daysAgo(3) },
        ],
    },
];

export const mockMessages: Message[] = [
    {
        id: '1',
        type: 'user',
        content: '안경 어디 있어?',
        timestamp: minutesAgo(10),
    },
    {
        id: '2',
        type: 'system',
        content: '안경 위치를 찾았어요.',
        timestamp: minutesAgo(10),
        answerCard: {
            itemName: '안경',
            currentLocation: '거실 테이블 위',
            updatedAt: minutesAgo(5),
            history: mockItems[0].history,
        },
    },
];

export const mockClarificationOptions: ClarificationOption[] = [
    { id: '1', label: '안경' },
    { id: '2', label: '선글라스' },
    { id: '3', label: '돋보기' },
];

// Mock API delay
export const delay = (ms: number) =>
    new Promise(resolve => setTimeout(resolve, ms));
