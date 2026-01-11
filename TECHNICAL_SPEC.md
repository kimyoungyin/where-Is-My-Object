# 기술 스펙 (Technical Specification)

## 0. 문서 목적

MVP 개발에 필요한 **기술적 의사결정**과 **구현 상세**를 정의한다. 디자이너/프론트엔드/백엔드 개발자가 참고할 수 있도록 데이터 모델, API 스펙, 검색 로직, 인증 등을 구체화한다.

---

## 1. 기술 스택 확정 (MVP)

### 1.1 프론트엔드

```yaml
프레임워크: Next.js 16+ (App Router) # 현재 레포 기준
언어: TypeScript 5+
UI 라이브러리: shadcn/ui (Radix UI + Tailwind CSS)
상태 관리: Zustand 4+
폼 처리: React Hook Form + Zod
HTTP 클라이언트: fetch (Next.js 내장) + TanStack Query
실시간: (Phase 2) - MVP는 polling
```

**선정 이유:**

- Next.js: SSR/SEO + API Routes로 빠른 프로토타입
- shadcn/ui: 복사 가능한 컴포넌트, 커스터마이징 용이
- Zustand: 최소한의 보일러플레이트, 작은 번들 사이즈

### 1.2 백엔드

```yaml
프레임워크: Next.js API Routes (모노레포) 또는 FastAPI (분리 시)
언어: TypeScript (Next.js) 또는 Python (FastAPI)
인증: NextAuth.js (소셜 로그인)
ORM: Prisma (PostgreSQL)
검증: Zod (TypeScript) 또는 Pydantic (Python)
```

**MVP 권장: Next.js 모노레포**

- 이유: 배포 단순화, 타입 공유, 팀 규모 작을 때 유리
- 확장 시: 백엔드 분리(FastAPI)로 마이그레이션 가능

### 1.3 AI/ML (비용 최적화) ✅

```yaml
LLM (Primary): Google Gemini 2.0 Flash ✅ MVP 채택
  - 무료 티어: 월 150만 토큰 (일 1,500 requests)
  - 유료: ~$0.075/1M input, ~$0.30/1M output (타사 대비 비용 우위)
  - JSON 지원: responseMimeType + responseJsonSchema
  - 한국어 성능: ⭐⭐⭐ (Google 모델)

LLM (Fallback): Groq Llama 3.1 8B
  - 무료 티어: 일 14,400 requests (분당 30req)
  - 속도: 초고속 (LPU 기반 추론)
  - JSON 지원: function calling/tool use
  - 한국어 성능: ⭐⭐ (다국어 지원)

임베딩: Google text-embedding-004 (768 dim)
  - 무료 티어 포함 (Gemini API 일부)

STT: (Phase 2) (후보) Google Speech-to-Text
프레임워크: @google/generative-ai (공식 SDK)
```

**비용 추정 (사용자 100명 기준):**

- **Gemini 2.0 Flash (무료 티어 활용):**
    - 사용자당 월 저장 10회, 조회 20회 = ~3만 토큰/사용자
    - 100명 × 3만 = 300만 토큰/월
    - **무료 티어 150만 내**: $0/월
    - **초과분**: ~$11.25/월 ($0.075 × 1.5M input)
- **월 예상 비용: $0-15** (타사 대비 비용 절감) ✅

### 1.4 데이터베이스

```yaml
관계형 DB: PostgreSQL 15+ (Supabase 또는 Neon)
벡터 검색: Supabase Vector (pgvector 확장) ✅
캐시: (선택) Upstash Redis (Rate limiting용)
파일 저장: (Phase 2) Supabase Storage 또는 Cloudflare R2
```

**벡터 DB 선정: Supabase Vector**

- 서버리스, PostgreSQL 기반 (RLS 활용 가능)
- 관계형 + 벡터 검색을 하나의 쿼리로 처리
- 무료 티어: 500MB, 확장 시 $25/월~
- 대안: Pinecone (전용 벡터 DB, 더 빠르지만 비용 높음)

### 1.5 인프라

```yaml
호스팅: Vercel (Next.js)
모니터링: Sentry (에러), Vercel Analytics (웹 분석)
로깅: (개발) Console, (운영) Vercel Logs 또는 BetterStack
환경 변수: Vercel Environment Variables
CI/CD: Vercel Git Integration (자동 배포)
```

---

## 2. 데이터 모델 상세 (ERD + 제약조건)

### 2.1 ERD (Entity Relationship Diagram)

```
┌──────────────┐         ┌──────────────┐
│   accounts   │         │    users     │
│--------------│         │--------------│
│ id (PK)      │────1:N──│ id (PK)      │
│ user_id (FK) │         │ email        │
│ provider     │         │ name         │
│ provider_id  │         │ image        │
│ access_token │         │ created_at   │
└──────────────┘         │ updated_at   │
                         └──────┬───────┘
                                │
                                │ 1:N
                                │
                         ┌──────┴───────┐
                         │    items     │
                         │--------------│
                         │ id (PK)      │
                         │ user_id (FK) │
                         │ name         │───────┐
                         │ normalized   │       │ (정규화명)
                         │ description  │       │
                         │ embedding    │───────┤ vector(768)
                         │ category     │       │
                         │ created_at   │       │
                         │ updated_at   │       │
                         └──────┬───────┘       │
                                │               │
                                │ 1:N           │
                                │               │
                         ┌──────┴────────┐      │
                         │  locations    │      │
                         │---------------│      │
                         │ id (PK)       │      │
                         │ item_id (FK)  │      │
                         │ location_text │──────┤ (자연어)
                         │ room          │      │
                         │ is_current    │──────┤ UNIQUE(item_id, TRUE)
                         │ created_at    │      │
                         │ moved_by_id   │──────┤ (FK: users, nullable)
                         └───────────────┘      │
                                                 │
                         ┌──────────────┐       │
                         │ feedbacks    │       │
                         │--------------│       │
                         │ id (PK)      │       │
                         │ user_id (FK) │       │
                         │ location_id  │───────┘
                         │ is_correct   │
                         │ created_at   │
                         └──────────────┘
```

### 2.2 Prisma Schema (상세)

```prisma
// prisma/schema.prisma

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [vector] // Supabase pgvector
}

// NextAuth.js 표준 스키마
model Account {
  id                String  @id @default(cuid())
  userId            String  @map("user_id")
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id")
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime? @map("email_verified")
  image         String?
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  accounts      Account[]
  sessions      Session[]
  items         Item[]
  feedbacks     Feedback[]
  movedItems    Location[] @relation("MovedBy")

  @@map("users")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verificationtokens")
}

// 핵심 도메인 모델
model Item {
  id          String                        @id @default(cuid())
  userId      String                        @map("user_id")
  name        String                        // 사용자 입력 원문
  normalized  String                        // 정규화명 (소문자, 공백 제거)
  description String?                       // 추가 설명 (선택)
  embedding   Unsupported("vector(768)")?   // 임베딩 벡터 (text-embedding-004: 768 dim)
  category    String?                       // (Phase 2) 자동 분류
  createdAt   DateTime                      @default(now()) @map("created_at")
  updatedAt   DateTime                      @updatedAt @map("updated_at")

  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  locations Location[]

  @@unique([userId, normalized]) // 사용자당 동일 물건 중복 방지
  @@index([userId, normalized])
  @@index([embedding], type: Ivfflat) // 벡터 검색 인덱스 (Supabase)
  @@map("items")
}

model Location {
  id           String   @id @default(cuid())
  itemId       String   @map("item_id")
  locationText String   @map("location_text") // 자연어 위치
  room         String?  // 추출된 공간명 (거실, 침실 등)
  isCurrent    Boolean  @default(true) @map("is_current")
  createdAt    DateTime @default(now()) @map("created_at")
  movedById    String?  @map("moved_by_id") // (Phase 2) 공유 시 누가 옮겼는지

  item      Item       @relation(fields: [itemId], references: [id], onDelete: Cascade)
  movedBy   User?      @relation("MovedBy", fields: [movedById], references: [id])
  feedbacks Feedback[]

  @@unique([itemId, isCurrent], name: "unique_current_location") // 물건당 현재 위치 1개만
  @@index([itemId, isCurrent])
  @@index([createdAt])
  @@map("locations")
}

model Feedback {
  id         String   @id @default(cuid())
  userId     String   @map("user_id")
  locationId String   @map("location_id")
  isCorrect  Boolean  @map("is_correct")
  comment    String?  // (선택) "다른 위치예요: ..."
  createdAt  DateTime @default(now()) @map("created_at")

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  location Location @relation(fields: [locationId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([locationId])
  @@map("feedbacks")
}
```

### 2.3 제약 조건 & 비즈니스 규칙

#### 2.3.1 물건(Item) 정규화 규칙

```typescript
// lib/item-normalizer.ts

export function normalizeItemName(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, ' ') // 연속 공백 제거
        .replace(/[^\w\sㄱ-ㅎㅏ-ㅣ가-힣]/g, ''); // 특수문자 제거
}

// 동일 물건 판단 예시:
// "안경" === "안경 " === "안 경" (정규화 후 모두 "안경")
// "맥북 충전기" !== "휴대폰 충전기" (다른 물건)
```

**MVP 정책:**

- 사용자가 "안경"을 다시 저장하면 → 기존 안경의 위치를 업데이트(새 물건 생성 X)
- "검은색 안경"은 "안경"과 다른 물건으로 취급 → 사용자가 명확히 구분한 경우

**Phase 2 고도화:**

- LLM으로 동일성 판단 ("안경" vs "선글라스" → 사용자에게 물어보기)

#### 2.3.2 위치(Location) 현재성 보장

```sql
-- PostgreSQL Unique Partial Index
CREATE UNIQUE INDEX unique_current_location
ON locations (item_id)
WHERE is_current = true;
```

**동작:**

1. 새 위치 저장 시 → 기존 `is_current=true`를 `false`로 변경(트랜잭션)
2. 물건당 `is_current=true`는 항상 1개만 존재
3. 히스토리 조회: `is_current=false` + `ORDER BY created_at DESC`

#### 2.3.3 임베딩 생성 시점

```typescript
// 물건 저장 시 임베딩 생성
async function saveItem(userId: string, name: string) {
    const normalized = normalizeItemName(name);
    const embeddingText = `${name}`; // 또는 name + description

    // Gemini Embedding (text-embedding-004, 768 dim)
    // NOTE: 실제 구현에서는 싱글톤으로 생성해 재사용 권장
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const embedModel = genAI.getGenerativeModel({
        model: 'text-embedding-004',
    });
    const { embedding } = await embedModel.embedContent(embeddingText);

    await prisma.item.upsert({
        where: { userId_normalized: { userId, normalized } },
        update: {
            name, // 원문은 업데이트 (사용자가 "안경"에서 "검은 안경"으로 변경 가능)
            embedding: embedding.values,
        },
        create: {
            userId,
            name,
            normalized,
            embedding: embedding.values,
        },
    });
}
```

---

## 3. 검색 로직 상세 (벡터 + 하이브리드)

### 3.1 검색 전략 (MVP)

```
사용자 질의: "내 안경 어디 있어?"
    │
    ├─ Step 1: 의도 파악 (LLM Structured Output)
    │    → Intent: FIND, item_name: "안경"
    │
    ├─ Step 2: 다단계 검색 (Hybrid Search)
    │    │
    │    ├─ 2-1. 정규화명 완전 일치 (Exact Match)
    │    │      SELECT * FROM items
    │    │      WHERE user_id = ? AND normalized = '안경'
    │    │      → HIT: 바로 반환 ✅
    │    │
    │    ├─ 2-2. 벡터 유사도 검색 (Semantic Search)
    │    │      SELECT *, embedding <=> query_embedding AS distance
    │    │      FROM items
    │    │      WHERE user_id = ?
    │    │      ORDER BY distance
    │    │      LIMIT 5
    │    │      → 유사도 > 0.8: 후보로 제시
    │    │      → "혹시 '선글라스'를 찾으시나요?"
    │    │
    │    └─ 2-3. 최근성 가중치 (Recency Boost)
    │           - 7일 이내: +1.0
    │           - 30일 이내: +0.5
    │           - 90일 이후: 경고 표시
    │
    └─ Step 3: 응답 생성
         → 현재 위치 + 상대시간 + 피드백 버튼
```

### 3.2 Supabase Vector 쿼리 예시

```typescript
// lib/search.ts

import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function searchItems(userId: string, query: string, limit = 5) {
    // 1. 정규화명 완전 일치 시도
    const normalized = normalizeItemName(query);
    const { data: exactMatch } = await supabase
        .from('items')
        .select('*, locations!inner(*)')
        .eq('user_id', userId)
        .eq('normalized', normalized)
        .eq('locations.is_current', true)
        .single();

    if (exactMatch) {
        return { type: 'exact', item: exactMatch };
    }

    // 2. 벡터 유사도 검색
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const embedModel = genAI.getGenerativeModel({
        model: 'text-embedding-004',
    });
    const { embedding } = await embedModel.embedContent(query);

    const { data: semanticMatches } = await supabase.rpc('match_items', {
        query_embedding: embedding.values,
        match_threshold: 0.7, // 유사도 임계값
        match_count: limit,
        user_id: userId,
    });

    // 3. 최근성 가중치 적용
    const now = new Date();
    const rankedMatches = semanticMatches
        ?.map(item => {
            const daysSinceUpdate = Math.floor(
                (now.getTime() - new Date(item.updated_at).getTime()) / 86400000
            );

            let recencyScore = 0;
            if (daysSinceUpdate <= 7) recencyScore = 1.0;
            else if (daysSinceUpdate <= 30) recencyScore = 0.5;
            else if (daysSinceUpdate <= 90) recencyScore = 0.2;

            return {
                ...item,
                finalScore: item.similarity + recencyScore,
                isStale: daysSinceUpdate > 90,
            };
        })
        .sort((a, b) => b.finalScore - a.finalScore);

    return {
        type: rankedMatches.length === 1 ? 'single' : 'multiple',
        items: rankedMatches,
    };
}
```

### 3.3 Supabase SQL Function (pgvector)

```sql
-- Supabase SQL Editor에서 실행

create or replace function match_items (
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  user_id text
)
returns table (
  id text,
  name text,
  normalized text,
  similarity float,
  location_text text,
  updated_at timestamp
)
language sql stable
as $$
  select
    i.id,
    i.name,
    i.normalized,
    1 - (i.embedding <=> query_embedding) as similarity,
    l.location_text,
    l.created_at as updated_at
  from items i
  inner join locations l on l.item_id = i.id and l.is_current = true
  where i.user_id = match_items.user_id
    and 1 - (i.embedding <=> query_embedding) > match_threshold
  order by i.embedding <=> query_embedding
  limit match_count;
$$;
```

---

## 4. LLM 통합 상세 (Gemini 2.0 Flash + Groq Fallback)

### 4.1 의도 분류 Prompt + JSON Schema

```typescript
// lib/llm.ts

import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Zod Schema 정의
const IntentSchema = z.object({
    intent: z.enum(['SAVE', 'FIND', 'UPDATE', 'DELETE', 'CLARIFY', 'UNKNOWN']),
    item_name: z.string().optional().describe('물건 이름'),
    location_text: z.string().optional().describe('위치 (자연어)'),
    room: z.string().optional().describe('공간명 (거실, 침실 등)'),
    confidence: z.number().min(0).max(1).describe('분류 신뢰도'),
    needs_clarification: z.boolean().describe('추가 질문 필요 여부'),
    clarification_question: z
        .string()
        .optional()
        .describe('사용자에게 물어볼 질문'),
});

export type Intent = z.infer<typeof IntentSchema>;

export async function classifyIntent(
    userMessage: string,
    recentContext?: string[]
): Promise<Intent> {
    const systemPrompt = `당신은 물건 위치 추적 AI 비서입니다.
사용자의 메시지에서 의도와 엔티티를 추출하세요.

의도 종류:
- SAVE: 물건 위치를 저장 (예: "안경 거실에 뒀어")
- FIND: 물건 위치를 찾기 (예: "내 안경 어디 있어?")
- UPDATE: 물건 위치 이동 (예: "안경을 침대로 옮겼어")
- DELETE: 물건 삭제 (예: "안경 기록 지워줘")
- CLARIFY: 정보가 불충분 (예: "그거 어디 있어?")
- UNKNOWN: 범위 밖의 요청

규칙:
1. item_name이 불명확하면 needs_clarification=true로 설정
2. location_text는 가능한 한 원문 그대로 추출
3. room은 "거실, 침실, 주방, 욕실, 현관, 베란다" 등 표준화`;

    const userPrompt = `사용자 메시지: "${userMessage}"
${recentContext ? `\n최근 대화:\n${recentContext.join('\n')}` : ''}`;

    try {
        // Primary: Gemini 2.0 Flash
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash-exp',
            generationConfig: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: 'object',
                    properties: {
                        intent: {
                            type: 'string',
                            enum: [
                                'SAVE',
                                'FIND',
                                'UPDATE',
                                'DELETE',
                                'CLARIFY',
                                'UNKNOWN',
                            ],
                        },
                        item_name: { type: 'string', nullable: true },
                        location_text: { type: 'string', nullable: true },
                        room: { type: 'string', nullable: true },
                        confidence: { type: 'number', minimum: 0, maximum: 1 },
                        needs_clarification: { type: 'boolean' },
                        clarification_question: {
                            type: 'string',
                            nullable: true,
                        },
                    },
                    required: ['intent', 'confidence', 'needs_clarification'],
                },
                temperature: 0.1,
            },
        });

        const result = await model.generateContent([
            {
                role: 'user',
                parts: [{ text: systemPrompt + '\n\n' + userPrompt }],
            },
        ]);

        const response = result.response;
        const parsed = JSON.parse(response.text()) as Intent;
        return parsed;
    } catch (error) {
        // Fallback: Groq (초고속, 무료 티어)
        console.warn('Gemini failed, falling back to Groq:', error);
        return classifyIntentWithGroq(userMessage, recentContext);
    }
}

async function classifyIntentWithGroq(
    userMessage: string,
    recentContext?: string[]
): Promise<Intent> {
    // Groq Fallback 구현 (간단한 JSON mode)
    const Groq = (await import('groq-sdk')).default;
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [
            {
                role: 'system',
                content: 'Extract intent from user message as JSON.',
            },
            { role: 'user', content: userMessage },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
    });

    return JSON.parse(completion.choices[0].message.content!) as Intent;
}
```

### 4.2 에러 처리 전략

```typescript
// lib/error-handler.ts

export class LLMError extends Error {
    constructor(
        public code:
            | 'REFUSAL'
            | 'LENGTH'
            | 'TIMEOUT'
            | 'RATE_LIMIT'
            | 'UNKNOWN',
        message: string
    ) {
        super(message);
        this.name = 'LLMError';
    }
}

export async function withLLMRetry<T>(
    fn: () => Promise<T>,
    maxRetries = 2
): Promise<T> {
    let lastError: Error;

    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;

            // SDK/HTTP 클라이언트에 종속되지 않도록 "상태코드/메시지" 기반으로 분기
            const anyErr = error as any;
            const status =
                anyErr?.status ??
                anyErr?.response?.status ??
                anyErr?.cause?.status;
            const message = String(anyErr?.message ?? '');

            // Rate limit (429)
            if (
                status === 429 ||
                message.includes('429') ||
                message.toLowerCase().includes('rate')
            ) {
                await new Promise(r => setTimeout(r, 1000 * (i + 1))); // 지수 백오프
                continue;
            }

            // Timeout (408/AbortError)
            if (
                status === 408 ||
                anyErr?.name === 'AbortError' ||
                message.toLowerCase().includes('timeout')
            ) {
                if (i < maxRetries - 1) continue;
                throw new LLMError(
                    'TIMEOUT',
                    '요청이 지연되고 있어요. 다시 시도해 주세요.'
                );
            }

            throw error; // 재시도 불가능한 에러
        }
    }

    throw lastError!;
}
```

---

## 5. 인증 상세 (소셜 로그인)

### 5.1 NextAuth.js 설정

> **버전 주의:** `next-auth`는 v4와 v5(Auth.js)에서 설정/패키지명이 달라집니다.
>
> - v4: `next-auth` + `@next-auth/prisma-adapter`
> - v5(Auth.js): `next-auth@beta` + `@auth/prisma-adapter` (권장: Next.js 최신 버전 사용 시)

```typescript
// app/api/auth/[...nextauth]/route.ts

import NextAuth, { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            authorization: {
                params: {
                    prompt: 'consent',
                    access_type: 'offline',
                    response_type: 'code',
                },
            },
        }),
        // Phase 2: 카카오, 애플 추가
    ],
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30일
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
            }
            return session;
        },
    },
    pages: {
        signIn: '/login',
        error: '/login', // 에러 시 로그인 페이지로 (쿼리 파라미터에 에러 코드 포함)
    },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

```typescript
// (권장) v5(Auth.js) 예시: app/api/auth/[...nextauth]/route.ts
// - adapter 패키지명이 다름: @auth/prisma-adapter

import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

export const {
    handlers: { GET, POST },
    auth,
} = NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            authorization: {
                params: {
                    prompt: 'consent',
                    access_type: 'offline',
                    response_type: 'code',
                },
            },
        }),
    ],
    pages: {
        signIn: '/login',
        error: '/login',
    },
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60,
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) token.id = (user as any).id;
            return token;
        },
        async session({ session, token }) {
            if (session.user) (session.user as any).id = token.id as string;
            return session;
        },
    },
});
```

### 5.2 로그인 화면 구성

```typescript
// app/login/page.tsx

"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "next/navigation";

export default function LoginPage() {
    const searchParams = useSearchParams();
    const error = searchParams.get("error");

    const errorMessages: Record<string, string> = {
        OAuthSignin: "로그인 요청을 시작하지 못했어요.",
        OAuthCallback: "로그인 응답을 처리하지 못했어요.",
        OAuthCreateAccount: "계정을 생성하지 못했어요.",
        EmailCreateAccount: "이메일로 계정을 생성하지 못했어요.",
        Callback: "로그인 중 문제가 발생했어요.",
        OAuthAccountNotLinked: "이미 다른 방법으로 가입된 이메일이에요.",
        Default: "로그인에 실패했어요. 다시 시도해 주세요.",
    };

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-6 p-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Where Is My Object</h1>
                    <p className="mt-2 text-muted-foreground">
                        AI가 기억하는 나만의 물건 위치 비서
                    </p>
                </div>

                {error && (
                    <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                        {errorMessages[error] || errorMessages.Default}
                    </div>
                )}

                <div className="space-y-3">
                    <Button
                        className="w-full"
                        size="lg"
                        onClick={() =>
                            signIn("google", { callbackUrl: "/chat" })
                        }
                    >
                        <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                            {/* Google 아이콘 */}
                        </svg>
                        Google로 시작하기
                    </Button>

                    {/* Phase 2: 카카오, 애플 버튼 추가 */}
                </div>

                <p className="text-center text-xs text-muted-foreground">
                    로그인하면{" "}
                    <a href="/terms" className="underline">
                        이용약관
                    </a>{" "}
                    및{" "}
                    <a href="/privacy" className="underline">
                        개인정보처리방침
                    </a>
                    에 동의하는 것으로 간주됩니다.
                </p>
            </div>
        </div>
    );
}
```

### 5.3 보안 설정

```typescript
// middleware.ts - 인증 보호

import { withAuth } from 'next-auth/middleware';

export default withAuth({
    pages: {
        signIn: '/login',
    },
});

export const config = {
    matcher: [
        '/chat/:path*',
        '/items/:path*',
        '/settings/:path*',
        '/api/items/:path*',
        '/api/locations/:path*',
    ],
};
```

---

## 6. API 스펙 (RESTful)

### 6.1 엔드포인트 목록

```
POST   /api/chat              # 챗 메시지 전송 (의도 분류 + 액션)
GET    /api/items             # 물건 목록 조회
GET    /api/items/:id         # 물건 상세 조회
DELETE /api/items/:id         # 물건 삭제
GET    /api/items/:id/history # 위치 히스토리
POST   /api/feedback          # 피드백 저장
GET    /api/search            # 물건 검색 (쿼리 파라미터)
```

### 6.2 POST /api/chat (핵심)

**Request:**

```json
{
    "message": "안경 거실 테이블 위에 뒀어",
    "conversationId": "optional-uuid" // (Phase 2) 대화 컨텍스트용
}
```

**Response (SAVE 성공):**

```json
{
    "intent": "SAVE",
    "item": {
        "id": "clx123",
        "name": "안경",
        "normalized": "안경"
    },
    "location": {
        "id": "clx456",
        "locationText": "거실 테이블 위",
        "room": "거실",
        "createdAt": "2026-01-11T10:30:00Z"
    },
    "response": "안경을 **거실 테이블 위**로 저장했어요. (방금)",
    "needsFeedback": false
}
```

**Response (FIND 성공):**

```json
{
    "intent": "FIND",
    "item": {
        "id": "clx123",
        "name": "안경"
    },
    "location": {
        "id": "clx456",
        "locationText": "거실 테이블 위",
        "room": "거실",
        "createdAt": "2026-01-08T15:20:00Z",
        "relativeTime": "3일 전"
    },
    "history": [
        {
            "locationText": "침대 옆",
            "createdAt": "2026-01-05T08:00:00Z"
        }
    ],
    "response": "안경은 **거실 테이블 위**에 있어요. 3일 전에 업데이트했어요.",
    "needsFeedback": true,
    "isStale": false
}
```

**Response (CLARIFY 필요):**

```json
{
    "intent": "CLARIFY",
    "candidates": [
        { "id": "clx123", "name": "안경" },
        { "id": "clx789", "name": "선글라스" }
    ],
    "response": "어떤 물건을 찾으세요?",
    "needsFeedback": false
}
```

**Error Response:**

```json
{
    "error": {
        "code": "LLM_TIMEOUT",
        "message": "요청이 지연되고 있어요. 다시 시도해 주세요.",
        "retryable": true
    }
}
```

### 6.3 GET /api/items

**Query Parameters:**

```
?search=안경   # (선택) 검색어
?limit=20      # (기본: 50)
?offset=0      # (페이지네이션)
```

**Response:**

```json
{
    "items": [
        {
            "id": "clx123",
            "name": "안경",
            "currentLocation": {
                "locationText": "거실 테이블 위",
                "room": "거실",
                "updatedAt": "2026-01-08T15:20:00Z",
                "relativeTime": "3일 전"
            }
        }
    ],
    "total": 42,
    "hasMore": true
}
```

### 6.4 POST /api/feedback

**Request:**

```json
{
    "locationId": "clx456",
    "isCorrect": false,
    "comment": "실제로는 침대 옆에 있어요" // (선택)
}
```

**Response:**

```json
{
    "success": true,
    "message": "피드백 감사합니다"
}
```

---

## 7. 성능 & 비용 최적화

### 7.1 캐싱 전략

```typescript
// 1. 물건 목록 - React Query로 5분 캐싱
export function useItems() {
    return useQuery({
        queryKey: ['items'],
        queryFn: () => fetch('/api/items').then(r => r.json()),
        staleTime: 5 * 60 * 1000,
    });
}

// 2. LLM 응답 - Redis 캐싱 (동일 질의)
// (Phase 2) 사용자별 최근 10개 질의/응답 캐싱
```

### 7.2 임베딩 비용 절감

```typescript
// 물건 이름이 변경되지 않으면 임베딩 재생성 안 함
async function upsertItem(userId: string, name: string) {
    const normalized = normalizeItemName(name);
    const existing = await prisma.item.findUnique({
        where: { userId_normalized: { userId, normalized } },
    });

    // 이름이 동일하면 임베딩 재사용
    if (existing && existing.name === name) {
        return existing;
    }

    // 변경된 경우에만 재생성
    const embedding = await generateEmbedding(name);
    // ...
}
```

### 7.3 Rate Limiting

```typescript
// middleware.ts - IP 기반 제한

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, '10 s'), // 10초당 10회
});

export async function middleware(request: Request) {
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
    const { success } = await ratelimit.limit(ip);

    if (!success) {
        return new Response('Too Many Requests', { status: 429 });
    }
}
```

---

## 8. 모니터링 & 로깅

### 8.1 주요 메트릭

```typescript
// lib/analytics.ts

export const metrics = {
    // LLM 성능
    llm_latency: histogram('llm_latency_ms', [100, 500, 1000, 2000, 5000]),
    llm_errors: counter('llm_errors_total', ['error_type']),

    // 검색 성능
    search_latency: histogram('search_latency_ms', [50, 100, 200, 500]),
    search_results: histogram('search_results_count', [0, 1, 5, 10]),

    // 사용자 행동
    intent_distribution: counter('intent_total', ['intent_type']),
    feedback_score: gauge('feedback_correct_rate'),
};

// 사용 예시
export async function classifyIntentWithMetrics(message: string) {
    const start = performance.now();
    try {
        const intent = await classifyIntent(message);
        metrics.llm_latency.observe(performance.now() - start);
        metrics.intent_distribution.inc({ intent_type: intent.intent });
        return intent;
    } catch (error) {
        metrics.llm_errors.inc({ error_type: error.constructor.name });
        throw error;
    }
}
```

### 8.2 Sentry 설정

```typescript
// sentry.config.ts

import * as Sentry from '@sentry/nextjs';

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.1, // 10% 트레이싱
    beforeSend(event, hint) {
        // 민감 정보 제거
        if (event.request?.data) {
            event.request.data = '[REDACTED]';
        }
        return event;
    },
});
```

---

## 9. 배포 & DevOps

### 9.1 환경 변수 (필수)

```bash
# .env.example

# Database
DATABASE_URL="postgresql://..."
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJxxx..."

# Auth
NEXTAUTH_URL="http://localhost:3000" # 프로덕션: https://yourdomain.com
NEXTAUTH_SECRET="xxx" # openssl rand -base64 32

# OAuth
GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="xxx"

# AI (비용 최적화) ✅
GEMINI_API_KEY="AIzaSyxxx" # Primary (무료 티어 150만 토큰/월)
GROQ_API_KEY="gsk_xxx" # Fallback (무료 티어 14.4K req/일)
# (Phase 2) STT 도입 시: Google STT 키/설정 추가

# Monitoring (선택)
NEXT_PUBLIC_SENTRY_DSN="https://xxx@sentry.io/xxx"
UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="xxx"
```

### 9.2 Vercel 배포 설정

```json
// vercel.json

{
    "buildCommand": "prisma generate && next build",
    "installCommand": "pnpm install",
    "framework": "nextjs",
    "regions": ["icn1"], // 서울 리전
    "env": {
        "DATABASE_URL": "@database_url",
        "GEMINI_API_KEY": "@gemini_api_key"
    }
}
```

### 9.3 CI/CD (GitHub Actions)

```yaml
# .github/workflows/ci.yml

name: CI

on: [push, pull_request]

jobs:
    lint-and-test:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: pnpm/action-setup@v2
              with:
                  version: 8
            - uses: actions/setup-node@v4
              with:
                  node-version: 20
                  cache: 'pnpm'

            - run: pnpm install
            - run: pnpm lint
            - run: pnpm type-check
            - run: pnpm test # (Phase 2)

            - name: Prisma Validate
              run: pnpm prisma validate
```

---

## 10. 보안 체크리스트

- [x] 환경 변수로 시크릿 관리 (코드에 하드코딩 금지)
- [x] NextAuth.js로 CSRF 보호
- [x] Prisma로 SQL Injection 방지
- [x] Rate Limiting (Upstash Redis)
- [x] Row Level Security는 애플리케이션 레벨에서 처리 (userId 필터링)
- [x] HTTPS 강제 (Vercel 기본)
- [x] 개인정보 최소수집 (이름, 이메일, 물건 위치만)
- [x] Sentry에서 민감 정보 제거 (beforeSend)
- [ ] (Phase 2) Supabase RLS 활성화 (DB 레벨 보안 강화)

---

## 11. 개발 순서 (추천)

### Week 1-2: 인프라 & 인증

1. Next.js 프로젝트 생성 + Prisma 셋업
2. Supabase 프로젝트 생성 + pgvector 활성화
3. NextAuth.js 소셜 로그인 구현 (Google)
4. Prisma 마이그레이션 실행

### Week 3-4: 핵심 기능 (저장/조회)

5. LLM 의도 분류 구현 (Structured Outputs)
6. 물건 저장 로직 (정규화 + 임베딩)
7. 하이브리드 검색 구현 (정확 일치 + 벡터)
8. 챗 API 완성 (SAVE, FIND)

### Week 5-6: 프론트엔드

9. 로그인 페이지 (shadcn/ui)
10. 챗 UI (메시지 리스트 + 입력창)
11. AnswerCard + 피드백 버튼
12. 물건 목록/상세 화면

### Week 7-8: 개선 & 배포

13. UPDATE/DELETE 구현
14. 에러 처리 + 재시도 UX
15. Sentry + 분석 연동
16. Vercel 배포 + 도메인 연결

---

## 부록: 참고 문서

- [Gemini API 문서](https://ai.google.dev/gemini-api/docs)
- [Gemini API: Structured output(JSON)](https://ai.google.dev/gemini-api/docs/structured-output)
- [Supabase Vector](https://supabase.com/docs/guides/ai/vector-columns)
- [NextAuth.js](https://next-auth.js.org/)
- [Prisma PostgreSQL](https://www.prisma.io/docs/orm/overview/databases/postgresql)
- [shadcn/ui](https://ui.shadcn.com/)

---

**문서 버전**: 1.0  
**작성일**: 2026-01-11  
**다음 업데이트**: 프론트엔드 컴포넌트 상세 스펙 (디자인 완료 후)
