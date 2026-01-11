import { Suspense } from 'react';
import { ItemsContent } from '@/components/items/items-content';

export default function ItemsPage() {
    return (
        <Suspense fallback={null}>
            <ItemsContent />
        </Suspense>
    );
}
