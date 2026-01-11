'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';

/**
 * 루트 페이지 - 자동 리다이렉트
 *
 * MVP 전략: 사용자를 즉시 핵심 기능으로 안내
 * - 인증됨: /chat (메인 기능)
 * - 미인증: /login (로그인 화면)
 *
 * TODO (Week 1-2 완료 후):
 * - NextAuth useSession()으로 실제 세션 체크
 * - 로딩 상태 개선 (스켈레톤/진행바)
 *
 * Phase 2 고려사항:
 * - 랜딩 페이지 추가 (마케팅/베타 모집 시)
 * - 서비스 소개/데모 영상
 */
export default function HomePage() {
    const router = useRouter();

    useEffect(() => {
        // TODO: NextAuth 구현 후 실제 세션 체크로 변경
        // import { useSession } from 'next-auth/react';
        // const { data: session, status } = useSession();
        //
        // if (status === 'loading') return; // 로딩 중
        // if (session) {
        //     router.replace('/chat');
        // } else {
        //     router.replace('/login');
        // }

        // 임시: 항상 로그인 화면으로 (인증 미구현)
        router.replace('/login');
    }, [router]);

    // 리다이렉트 중 로딩 표시
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-6">
                {/* Logo with subtle animation */}
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-foreground text-background">
                    <MapPin className="h-10 w-10 animate-pulse" />
                </div>

                {/* App name */}
                <div className="text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Where Is My Object
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        AI가 기억하는 나만의 물건 위치 비서
                    </p>
                </div>

                {/* Loading spinner */}
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                </div>
            </div>
        </div>
    );
}
