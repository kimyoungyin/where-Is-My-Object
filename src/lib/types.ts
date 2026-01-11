export interface LocationHistory {
    id: string;
    location: string;
    updatedAt: Date;
}

export interface Item {
    id: string;
    name: string;
    currentLocation: string;
    updatedAt: Date;
    history: LocationHistory[];
}

export interface Message {
    id: string;
    type: 'user' | 'system';
    content: string;
    timestamp: Date;
    answerCard?: AnswerCardData;
    clarificationOptions?: ClarificationOption[];
    isError?: boolean;
    errorAction?: 'retry' | 'rephrase' | 'select';
}

export interface AnswerCardData {
    itemName: string;
    currentLocation: string;
    updatedAt: Date;
    history: LocationHistory[];
    isStale?: boolean; // >90 days
}

export interface ClarificationOption {
    id: string;
    label: string;
}

export type AppState = 'empty' | 'loading' | 'success' | 'error';
export type ChatState = AppState | 'sending' | 'clarify';
