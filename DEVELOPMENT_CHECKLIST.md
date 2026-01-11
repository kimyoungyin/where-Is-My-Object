# 개발 단계 전환 체크리스트

> **현재 상태**: 프론트엔드 UI/UX 95% 완성, 백엔드 0% 구현
>
> **목표**: Week 1-2 완료 후 Week 3-4 핵심 기능 개발 진입

---

## Phase 0: 즉시 실행 (1일, 개발 환경 구축)

### 0.0 기준(고정) / 의사결정

- [ ] **프레임워크 버전 고정**: 현재 `package.json` 기준(Next.js/React)
- [ ] **패키지 매니저 고정**: pnpm
- [ ] **Auth 버전 결정**: `next-auth` v4 vs v5(Auth.js)
    - 결정 후: `TECHNICAL_SPEC.md`의 인증 코드(섹션 5.x)도 동일 버전 기준으로 동기화
- [ ] **LLM SDK 기준 고정**: Gemini(`@google/generative-ai`)를 1차로 사용
    - `TECHNICAL_SPEC.md` 내 OpenAI 관련 코드는 “대안/과거안”으로 격리 또는 삭제(혼선 방지)
- [ ] **로컬/배포 환경의 URL 전략 확정**: `NEXTAUTH_URL`(local/staging/prod) 운영 방식 결정

### 0.1 패키지 설치

```bash
# 백엔드 핵심
pnpm add @prisma/client @google/generative-ai @supabase/supabase-js zod

# Auth (둘 중 하나 선택)
# - v5(Auth.js) 권장 (Next.js 최신 버전과 궁합 좋음)
pnpm add next-auth@beta @auth/prisma-adapter
# - v4 선택 시
# pnpm add next-auth @next-auth/prisma-adapter

pnpm add zustand @tanstack/react-query

# 개발 도구
pnpm add -D prisma

# 선택적 (Phase 1 이후)
# pnpm add groq-sdk @upstash/ratelimit @sentry/nextjs
```

### 0.2 Prisma 초기화

```bash
# 1. Prisma 프로젝트 생성
npx prisma init

# 2. TECHNICAL_SPEC.md 섹션 2.2의 schema.prisma 복사
# 3. .env에 DATABASE_URL 추가 (Supabase 연결)
```

**Supabase 설정:**

1. https://supabase.com 에서 프로젝트 생성
2. Settings > Database > Connection string 복사
3. SQL Editor에서 pgvector 활성화:

```sql
create extension if not exists vector;
```

### 0.3 환경 변수 설정

- [ ] `.env.example` 생성 (팀 산출물 / 값은 비워둠)
- [ ] `.env.local` 생성 (개인 로컬 값)
- [ ] `NEXTAUTH_SECRET` 생성/설정

**예시 키(초안):**

- `DATABASE_URL=`
- `NEXTAUTH_URL=http://localhost:3000`
- `NEXTAUTH_SECRET=`
- `GOOGLE_CLIENT_ID=`
- `GOOGLE_CLIENT_SECRET=`
- `GEMINI_API_KEY=`

> Supabase SDK를 서버에서 직접 쓰는 경우에만(설계에 따라) 아래도 추가:
>
> - `SUPABASE_URL=`
> - `SUPABASE_SERVICE_ROLE_KEY=` (서버 전용)

**Google OAuth 설정:**

- Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

### 0.4 NextAuth 설정

```typescript
// src/app/api/auth/[...nextauth]/route.ts 생성
// TECHNICAL_SPEC.md 섹션 5.1 코드 참조
```

### 0.5 품질 게이트 (로컬 최소 기준)

- [ ] `pnpm lint` 통과
- [ ] `pnpm build` 통과

---

## Phase 1: Week 1-2 (인프라 & 인증)

### ✅ 1.1 완료된 작업

- [x] Next.js 프로젝트 생성
- [x] shadcn/ui 초기화
- [x] 5개 화면 UI 구현
- [x] 9개 컴포넌트 구현
- [x] 상태 관리 (Empty/Loading/Error) 구현

### 🚧 1.2 진행 중 / 대기 중

#### A. 데이터베이스 (P0 - 1일)

- [ ] `prisma/schema.prisma` 구현 (TECHNICAL_SPEC 섹션 2.2)
- [ ] Supabase Vector 설정 (섹션 3.3의 SQL Function)
- [ ] `npx prisma migrate dev --name init`
- [ ] `npx prisma generate`

**완료 조건 (DoD):**

- [ ] 마이그레이션이 성공하고, Supabase에 테이블이 생성됨
- [ ] Prisma Client로 간단한 쿼리 1개가 성공함(예: user create/find)
- [ ] `npx prisma studio`로 데이터 조회가 가능함

**검증:**

```bash
npx prisma studio  # DB 브라우저 실행
```

#### B. 인증 시스템 (P0 - 1일)

- [ ] NextAuth.js 설정 (TECHNICAL_SPEC 섹션 5.1)
- [ ] Google OAuth 연동
- [ ] Middleware 보호 (섹션 5.3)
- [ ] 로그인/로그아웃 플로우 테스트

**완료 조건 (DoD):**

- [ ] `/login`에서 Google 로그인 성공
- [ ] 미인증 시 `/chat`, `/items`, `/settings` 접근이 차단되고 `/login`으로 이동
- [ ] `session`이 정상 동작(브라우저 새로고침 후에도 로그인 유지)
- [ ] (중요) 채택한 `next-auth` 버전 기준으로 route/middleware가 정상 동작

**검증:**

- 로그인 → `/chat` 리다이렉트
- 미인증 시 `/login` 강제 이동
- 세션 30일 유지

#### C. 라이브러리 통합 (P1 - 0.5일)

- [ ] Zustand store 생성 (`src/stores/chat.ts`)
- [ ] TanStack Query 설정 (`src/app/providers.tsx`)
- [ ] Prisma Client 싱글톤 (`src/lib/prisma.ts`)

---

## Phase 2: Week 3-4 (핵심 기능 - LLM + CRUD)

### A. LLM 통합 (P0 - 2일)

#### 파일 구조:

```
src/lib/
  ├── llm.ts              # Gemini 2.0 Flash 통합 (TECHNICAL_SPEC 섹션 4.1)
  ├── llm-groq.ts         # Fallback
  ├── error-handler.ts    # 재시도 로직 (섹션 4.2)
  └── item-normalizer.ts  # 물건명 정규화 (섹션 2.3.1)
```

#### 작업:

- [ ] Gemini API 연동 (JSON Schema 구조화 출력)
- [ ] Intent 분류 (SAVE/FIND/UPDATE/DELETE/CLARIFY)
- [ ] Entity 추출 (item_name, location_text, room)
- [ ] 에러 처리 (refusal, incomplete, timeout, rate limit)
- [ ] Groq Fallback 구현

**검증:**

```typescript
// test/llm.test.ts (수동 테스트)
const result = await classifyIntent('안경 거실 테이블에 뒀어');
console.log(result);
// { intent: "SAVE", item_name: "안경", location_text: "거실 테이블에", ... }
```

### B. API 엔드포인트 (P0 - 3일)

#### 0. API 계약(Contract) 고정 (P0 - 0.5일)

- [ ] `TECHNICAL_SPEC.md` 섹션 6.2 기준으로 `/api/chat` Request/Response 타입(또는 Zod) 고정
- [ ] 실패 응답 포맷 최소 3종 고정: auth/validation/LLM 실패
- [ ] 프론트(UI 컴포넌트)가 기대하는 필드(예: answerCard/clarification/needsFeedback)를 응답과 매핑

#### 1. POST /api/chat (핵심 - 1.5일)

```typescript
// src/app/api/chat/route.ts
// TECHNICAL_SPEC 섹션 6.2 참조

1. 의도 분류 (LLM)
2. 분기:
   - SAVE: 물건 + 위치 저장 (정규화 + 임베딩)
   - FIND: 하이브리드 검색 (정확 일치 → 벡터 유사도)
   - UPDATE: 현재 위치 갱신 + 히스토리 저장
   - CLARIFY: 후보 리스트 반환
3. 응답 생성 (자연어 + 구조화 데이터)
```

**검증:**

- Postman/Thunder Client로 테스트
- 응답 형식이 TECHNICAL_SPEC 섹션 6.2와 일치하는지 확인

#### 2. GET /api/items (0.5일)

- 물건 목록 조회 (페이지네이션)
- 검색어 필터링 (name, location)

#### 3. GET /api/items/:id (0.5일)

- 물건 상세 + 위치 히스토리

#### 4. POST /api/feedback (0.5일)

- 피드백 저장 (맞아요/아니요)

### C. 검색 로직 (P0 - 2일)

#### 파일:

```typescript
// src/lib/search.ts (TECHNICAL_SPEC 섹션 3.2)
```

#### 작업:

- [ ] 정규화명 완전 일치 (1차)
- [ ] 벡터 유사도 검색 (2차, Supabase RPC)
- [ ] 최근성 가중치 (7일/30일/90일)
- [ ] 임베딩 생성 (Google text-embedding-004)

**검증:**

```typescript
// test/search.test.ts
const result = await searchItems(userId, '충전기');
// { type: "single", items: [...] }
```

### D. 프론트엔드 연동 (P1 - 1일)

- [ ] Mock import 제거 (`@/lib/mock` import 0개)
    - [ ] `src/app/(app)/chat/page.tsx`
    - [ ] `src/components/items/items-content.tsx`
    - [ ] `src/app/(app)/items/[id]/page.tsx`
- [ ] TanStack Query로 API 호출
- [ ] Zustand로 채팅 상태 관리
- [ ] 에러 핸들링 (네트워크, LLM 실패)

---

## Phase 3: Week 5-6 (테스트 & 최적화)

### A. 테스트 (P1)

- [ ] E2E 플로우 테스트 (로그인 → 저장 → 조회)
- [ ] 에러 시나리오 (LLM 실패, 네트워크 오류)
- [ ] 성능 측정 (응답 시간, 검색 정확도)

### B. 모니터링 (P2)

- [ ] Sentry 연동 (TECHNICAL_SPEC 섹션 8.2)
- [ ] Vercel Analytics 활성화
- [ ] Rate Limiting (Upstash Redis)

### C. 배포 (P0)

- [ ] Vercel 프로젝트 생성
- [ ] 환경 변수 설정
- [ ] 도메인 연결
- [ ] Google OAuth 프로덕션 설정

---

## 우선순위 요약

### 🔴 P0 (개발 차단 요소 - 즉시 해결)

1. **Prisma + Supabase 연동** (1일)
2. **NextAuth 설정** (1일)
3. **LLM 통합** (2일)
4. **POST /api/chat 구현** (1.5일)
5. **검색 로직** (2일)

**→ 총 7.5일 (Week 1-2 목표)**

### 🟡 P1 (Week 3-4)

- 나머지 API 엔드포인트 (2일)
- 프론트엔드 API 연동 (1일)
- 테스트 (2일)

### 🟢 P2 (Phase 2 이후)

- Groq Fallback
- Rate Limiting
- Sentry 모니터링
- 음성 입력 (STT)
- 이미지 인식

---

## 현재 상태 요약

| 구성 요소           | 완성도   | 비고                           |
| ------------------- | -------- | ------------------------------ |
| UI/UX 디자인        | **95%**  | ✅ 개발 단계 진입 가능         |
| 프론트엔드 컴포넌트 | **100%** | ✅ 모든 컴포넌트 구현됨        |
| 상태 관리           | **90%**  | ⚠️ Zustand 설치 필요           |
| 데이터베이스        | **0%**   | 🚨 Prisma + Supabase 설정 필요 |
| 인증 시스템         | **0%**   | 🚨 NextAuth 구현 필요          |
| API 라우트          | **0%**   | 🚨 6개 엔드포인트 구현 필요    |
| LLM 통합            | **0%**   | 🚨 Gemini API 연동 필요        |
| 검색 로직           | **0%**   | 🚨 하이브리드 검색 구현 필요   |

---

## 다음 단계 (즉시 시작 가능)

### 오늘 할 일 (Day 1)

```bash
# 1. 패키지 설치 (15분)
pnpm add @prisma/client @google/generative-ai @supabase/supabase-js

# Auth (둘 중 하나 선택)
# - v5(Auth.js) 권장
pnpm add next-auth@beta @auth/prisma-adapter
# - v4 선택 시
# pnpm add next-auth @next-auth/prisma-adapter

pnpm add zod zustand
pnpm add -D prisma

# 2. Supabase 프로젝트 생성 (10분)
# https://supabase.com → New Project

# 3. Prisma 초기화 (30분)
npx prisma init
# schema.prisma 작성 (TECHNICAL_SPEC 섹션 2.2 복사)

# 4. 환경 변수 설정 (20분)
# .env.local 파일 생성
# Google OAuth 설정

# 5. 데이터베이스 마이그레이션 (10분)
npx prisma migrate dev --name init
npx prisma generate
```

**검증:**

```bash
npx prisma studio  # DB 접속 확인
```

### 내일 할 일 (Day 2)

1. NextAuth 설정 (2시간)
2. 로그인 페이지 연동 (1시간)
3. Middleware 보호 (30분)
4. 로그인 플로우 테스트 (30분)

---

## 질문/의사결정 필요 사항

### 1. 데이터베이스

- [ ] Supabase 프로젝트 생성 완료?
- [ ] Google OAuth 클라이언트 ID 발급 완료?
- [ ] Gemini API Key 발급 완료? (https://aistudio.google.com/apikey)

### 2. 배포 환경

- [ ] Vercel 계정 준비?
- [ ] 도메인 구입 예정? (선택)

### 3. 우선순위 조정

- STT(음성 입력)를 MVP에 포함? → **권장: Phase 2로 연기**
- Groq Fallback을 MVP에 포함? → **권장: Phase 2로 연기**
- Rate Limiting을 MVP에 포함? → **권장: Phase 2로 연기**

---

**작성일**: 2026-01-12  
**다음 체크포인트**: Week 2 종료 시 (인증 + DB 완료)  
**목표**: Week 4 종료 시 챗 기능 완전 동작 (저장/조회/업데이트)
