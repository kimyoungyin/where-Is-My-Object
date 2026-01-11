'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    MapPin,
    ArrowLeft,
    AlertTriangle,
    MoreVertical,
    Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { mockItems } from '@/lib/mock';
import { getRelativeTime, isStale } from '@/lib/time';
import { toast } from 'sonner';

interface ItemDetailPageProps {
    params: Promise<{ id: string }>;
}

export default function ItemDetailPage({ params }: ItemDetailPageProps) {
    const { id } = use(params);
    const router = useRouter();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const item = mockItems.find(i => i.id === id);

    // Not found state
    if (!item) {
        return (
            <div className="flex flex-1 flex-col p-4">
                <Button
                    variant="ghost"
                    size="sm"
                    className="mb-4 w-fit gap-1"
                    onClick={() => router.back()}
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    뒤로
                </Button>
                <EmptyState
                    icon={<MapPin className="h-8 w-8" />}
                    title="물건을 찾을 수 없어요"
                    description="존재하지 않거나 삭제된 물건이에요"
                    action={{
                        label: '목록으로 돌아가기',
                        onClick: () => router.push('/items'),
                    }}
                    className="flex-1"
                />
            </div>
        );
    }

    const stale = isStale(item.updatedAt);

    const handleUpdateLocation = () => {
        // Navigate to chat with prefilled input
        router.push(
            `/chat?prefill=${encodeURIComponent(`${item.name} 위치 업데이트`)}`
        );
    };

    const handleDelete = () => {
        toast.success(`${item.name}이(가) 삭제되었어요`);
        setShowDeleteDialog(false);
        router.push('/items');
    };

    return (
        <div className="flex flex-1 flex-col p-4">
            {/* Back button and actions */}
            <div className="mb-4 flex items-center justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1"
                    onClick={() => router.back()}
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    뒤로
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="더 보기"
                        >
                            <MoreVertical className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={() => setShowDeleteDialog(true)}
                            className="text-destructive"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            삭제
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Item name */}
            <div className="mb-6">
                <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-semibold text-foreground">
                        {item.name}
                    </h2>
                    {stale && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning-foreground">
                            <AlertTriangle className="h-3 w-3" />
                            오래됨
                        </span>
                    )}
                </div>
            </div>

            {/* Current location card - prominently displayed */}
            <Card className="mb-6 border-2 border-accent/20 bg-accent/5">
                <CardContent className="p-6">
                    <div className="mb-2 text-sm font-medium text-muted-foreground">
                        현재 위치
                    </div>
                    <div className="flex items-start gap-3">
                        <MapPin
                            className="mt-1 h-6 w-6 shrink-0 text-accent"
                            aria-hidden="true"
                        />
                        <div>
                            <p className="text-2xl font-bold text-foreground">
                                {item.currentLocation}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {getRelativeTime(item.updatedAt)}에 업데이트됨
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stale warning */}
            {stale && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4">
                    <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                        aria-hidden="true"
                    />
                    <div>
                        <p className="font-medium text-foreground">
                            오래된 정보예요
                        </p>
                        <p className="text-sm text-muted-foreground">
                            90일 이상 업데이트되지 않았어요. 현재 위치가 맞나요?
                        </p>
                    </div>
                </div>
            )}

            {/* Update location button */}
            <Button onClick={handleUpdateLocation} className="mb-6 w-full">
                위치 업데이트하기
            </Button>

            {/* Location history */}
            {item.history.length > 1 && (
                <div>
                    <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                        이전 기록
                    </h3>
                    <div className="space-y-2">
                        {item.history.slice(1).map(record => (
                            <div
                                key={record.id}
                                className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                            >
                                <span className="text-sm text-foreground">
                                    {record.location}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {getRelativeTime(record.updatedAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Delete confirmation dialog */}
            <AlertDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>물건을 삭제할까요?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {item.name}의 모든 위치 기록이 삭제됩니다. 이 작업은
                            되돌릴 수 없어요.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            삭제
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
