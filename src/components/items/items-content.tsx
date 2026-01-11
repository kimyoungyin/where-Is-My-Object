'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { ItemListRow } from '@/components/items/item-list-row';
import { mockItems } from '@/lib/mock';

export function ItemsContent() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');

    // Filter items based on search query
    const filteredItems = useMemo(() => {
        if (!searchQuery.trim()) return mockItems;
        const query = searchQuery.toLowerCase();
        return mockItems.filter(
            item =>
                item.name.toLowerCase().includes(query) ||
                item.currentLocation.toLowerCase().includes(query)
        );
    }, [searchQuery]);

    // Empty state - no items at all
    if (mockItems.length === 0) {
        return (
            <div className="flex flex-1 flex-col p-4">
                <EmptyState
                    icon={<Package className="h-8 w-8" />}
                    title="저장된 물건이 없어요"
                    description="채팅에서 물건 위치를 저장해 보세요"
                    action={{
                        label: '채팅으로 이동',
                        onClick: () => router.push('/chat'),
                    }}
                    className="flex-1"
                />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-4 p-4">
            {/* Search input */}
            <div className="relative">
                <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    placeholder="물건 또는 위치 검색..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-9"
                    aria-label="물건 검색"
                />
            </div>

            {/* Items list or empty search results */}
            {filteredItems.length === 0 ? (
                <EmptyState
                    icon={<Search className="h-8 w-8" />}
                    title="검색 결과가 없어요"
                    description={`"${searchQuery}"에 해당하는 물건을 찾을 수 없어요`}
                    action={{
                        label: '검색어 지우기',
                        onClick: () => setSearchQuery(''),
                    }}
                    className="flex-1"
                />
            ) : (
                <div className="flex flex-col gap-2">
                    {filteredItems.map(item => (
                        <ItemListRow key={item.id} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
}
