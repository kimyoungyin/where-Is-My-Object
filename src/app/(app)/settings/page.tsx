'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Trash2, ChevronRight, User } from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

export default function SettingsPage() {
    const router = useRouter();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        // Simulate logout
        await new Promise(resolve => setTimeout(resolve, 500));
        toast.success('로그아웃되었어요');
        router.push('/login');
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        // Simulate account deletion
        await new Promise(resolve => setTimeout(resolve, 1000));
        toast.success('계정이 삭제되었어요');
        setShowDeleteDialog(false);
        router.push('/login');
    };

    const handleDataDeletion = () => {
        toast.success('모든 물건 데이터가 삭제되었어요');
    };

    // Mock user data
    const user = {
        email: 'user@example.com',
        name: '홍길동',
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4">
            {/* User profile card */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">계정 정보</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                            <User className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-medium text-foreground">
                                {user.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Settings list */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">설정</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                    >
                        <div className="flex items-center gap-3">
                            <LogOut className="h-5 w-5 text-muted-foreground" />
                            <span className="text-foreground">
                                {isLoggingOut ? '로그아웃 중...' : '로그아웃'}
                            </span>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </button>
                </CardContent>
            </Card>

            {/* Data management */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">데이터 관리</CardTitle>
                    <CardDescription>
                        저장된 데이터와 계정을 관리합니다
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <button
                        onClick={handleDataDeletion}
                        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                    >
                        <div className="flex items-center gap-3">
                            <Trash2 className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <span className="text-foreground">
                                    물건 데이터 삭제
                                </span>
                                <p className="text-xs text-muted-foreground">
                                    모든 물건과 위치 기록을 삭제해요
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </button>

                    <Separator />

                    <button
                        onClick={() => setShowDeleteDialog(true)}
                        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-destructive/10 focus-visible:bg-destructive/10 focus-visible:outline-none"
                    >
                        <div className="flex items-center gap-3">
                            <Trash2 className="h-5 w-5 text-destructive" />
                            <div>
                                <span className="text-destructive">
                                    계정 삭제
                                </span>
                                <p className="text-xs text-muted-foreground">
                                    계정과 모든 데이터를 영구적으로 삭제해요
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </button>
                </CardContent>
            </Card>

            {/* App info */}
            <div className="mt-auto pt-4 text-center text-xs text-muted-foreground">
                <p>Where Is My Object v1.0.0</p>
                <div className="mt-2 flex items-center justify-center gap-4">
                    <a href="#" className="underline-offset-4 hover:underline">
                        이용약관
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href="#" className="underline-offset-4 hover:underline">
                        개인정보처리방침
                    </a>
                </div>
            </div>

            {/* Delete account confirmation dialog */}
            <AlertDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            정말로 계정을 삭제할까요?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            계정을 삭제하면 모든 물건 데이터와 위치 기록이
                            영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없어요.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            취소
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteAccount}
                            disabled={isDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isDeleting ? '삭제 중...' : '계정 삭제'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
