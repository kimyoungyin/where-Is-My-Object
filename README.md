# Where Is My Object

> AI가 기억하는 나만의 물건 위치 비서

자연어로 물건의 위치를 기록하고, 언제든 간단한 질문으로 찾을 수 있는 개인화된 AI 비서 서비스

---

## 📚 문서 구조

### 1️⃣ 기획 단계 (완료)

| 문서                                             | 목적                              | 상태    |
| ------------------------------------------------ | --------------------------------- | ------- |
| [PROBLEM_DEFINITION.md](./PROBLEM_DEFINITION.md) | 문제 정의, 타겟 사용자, 핵심 가설 | ✅ 완료 |
| [SERVICE_DESIGN.md](./SERVICE_DESIGN.md)         | 서비스 개요, 기능, 비즈니스 모델  | ✅ 완료 |
| [MVP_SPEC.md](./MVP_SPEC.md)                     | MVP 기능 범위, 시나리오, UX 원칙  | ✅ 완료 |
| [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md)         | 기술 스택, 데이터 모델, API 스펙  | ✅ 완료 |

### 2️⃣ 디자인 단계 (완료: v0 프로토타입)

- [x] 정보구조(IA) 확정 (v0 화면 흐름 기준)
- [x] 와이어프레임 (5개 화면 × 4가지 상태) → v0로 구현/검증
- [x] UI 컴포넌트 디자인 (9개) → shadcn/ui 기반 구현
- [x] 디자인 시스템 (색상, 타이포, 간격) → Tailwind 기반 운영

**v0 산출물(근거):**

- 구현된 화면: 로그인, 챗, 물건 목록/상세, 설정
- 구현된 상태: Empty/Loading/Error
- 다음 단계: v0 UI를 유지한 채 백엔드/인증/검색을 붙이는 개발 단계로 전환

### 3️⃣ 개발 단계 (진입 준비 완료)

- 실행 체크리스트: **[DEVELOPMENT_CHECKLIST.md](./DEVELOPMENT_CHECKLIST.md)**
- [ ] 프로젝트 셋업 (Week 1-2)
- [ ] 백엔드 핵심 기능 (Week 3-4)
- [ ] 프론트엔드 연동/마무리 (Week 5-6)
- [ ] 테스트 & 배포 (Week 7-8)

---

## 🎯 MVP 핵심 기능

### ✅ Must-Have (MVP 포함)

1. **소셜 로그인** (Google OAuth)
2. **대화형 입력** (텍스트 챗 UI)
3. **저장/조회/업데이트** (LLM 의도 분류)
4. **하이브리드 검색** (정확 일치 + 벡터 유사도)
5. **피드백 루프** (맞아요/아니요)

### ⏳ Phase 2 (출시 후)

- 음성 입력 (STT)
- 이미지 인식
- 가족/그룹 공유
- 고급 분석/리포트
- 결제/구독 시스템

---

## 🛠️ 기술 스택 (확정)

```yaml
프론트엔드:
    - Next.js 16+ (App Router, TypeScript) # 현재 레포 기준
    - shadcn/ui (Radix UI + Tailwind CSS)
    - Zustand (상태 관리)
    - React Hook Form + Zod (폼/검증)
    - TanStack Query (서버 상태)

백엔드:
    - Next.js API Routes (모노레포)
    - Prisma 5+ (ORM)
    - NextAuth.js (소셜 로그인)

AI/ML (비용 최적화):
    - Google Gemini 2.0 Flash (의도 분류) ✅ 무료 티어 150만 토큰/월
    - Groq Llama 3.1 (Fallback, 초고속)
    - JSON Schema (구조화 출력)
    - Google text-embedding-004 (임베딩)

데이터베이스:
    - Supabase PostgreSQL 15+
    - pgvector (벡터 검색)
    - Upstash Redis (Rate limiting)

인프라:
    - Vercel (호스팅, CI/CD)
    - Sentry (에러 추적)
    - Vercel Analytics (웹 분석)
```

---

## 📊 데이터 모델 (핵심)

```
users (사용자)
  ├─ accounts (OAuth 연동)
  ├─ sessions (세션)
  └─ items (물건)
       ├─ id, name, normalized, embedding
       └─ locations (위치)
            ├─ location_text, room, is_current
            └─ feedbacks (피드백)
```

**핵심 제약:**

- `items.normalized`: 사용자당 유니크 (동일 물건 중복 방지)
- `locations.is_current`: 물건당 1개만 true (현재 위치 단일성)
- `embedding`: 768차원 벡터 (Google `text-embedding-004`, 유사도 검색용)

---

## 🔍 검색 로직 (하이브리드)

```
1. 정규화명 완전 일치 (Exact Match)
   → HIT: 즉시 반환 ✅

2. 벡터 유사도 검색 (Semantic Search)
   → 유사도 > 0.7: 후보 제시
   → "혹시 '선글라스'를 찾으시나요?"

3. 최근성 가중치 (Recency Boost)
   → 7일 이내: +1.0
   → 30일 이내: +0.5
   → 90일 이후: 경고 표시
```

---

## 🎨 디자인 단계 전환 체크리스트

### ✅ 완료된 작업

- [x] 데이터 모델 ERD + Prisma Schema
- [x] 인증 방식 확정 (Google OAuth)
- [x] 벡터 DB 선정 (Supabase Vector)
- [x] 검색 로직 상세화 (하이브리드)
- [x] API 스펙 초안 (6개 엔드포인트)
- [x] LLM 통합 전략 (Structured Outputs)
- [x] 에러 처리 전략 (재시도/백오프)

### 🎯 디자이너에게 전달할 자료

1. **MVP_SPEC.md** - UX 원칙, 화면별 요구사항
2. **TECHNICAL_SPEC.md** - API 응답 구조, 컴포넌트 목록
3. **우선순위**
    - Phase 1 (1-2주): 홈(챗) + AnswerCard + 재질문 UI
    - Phase 2 (2-3주): 물건 목록/상세 + 로그인
    - Phase 3 (3-4주): 에러 상태 + 반응형

---

## 📅 개발 로드맵 (8주)

### Week 1-2: 인프라 & 인증

- Next.js + Prisma 셋업
- Supabase 프로젝트 생성 + pgvector
- NextAuth.js Google 로그인
- DB 마이그레이션

### Week 3-4: 핵심 기능

- LLM 의도 분류 (Structured Outputs)
- 물건 저장 (정규화 + 임베딩)
- 하이브리드 검색 구현
- 챗 API (SAVE, FIND, UPDATE)

### Week 5-6: 프론트엔드

- 로그인 페이지
- 챗 UI (메시지 + 입력창)
- AnswerCard + 피드백
- 물건 목록/상세

### Week 7-8: 개선 & 배포

- 에러 처리 + 재시도
- Sentry + 분석 연동
- Vercel 배포
- 베타 테스트 (50-100명)

---

## 🚀 다음 단계 (즉시 시작 가능)

### 1️⃣ 개발 킥오프 (금주)

```bash
# 전달 자료
- MVP_SPEC.md (UX 원칙)
- TECHNICAL_SPEC.md (컴포넌트)
- 우선순위 정의 (3 Phase)

# 산출물 (Week 1-2)
- 개발 체크리스트 실행 (DEVELOPMENT_CHECKLIST.md)
- 인증/DB 연결 완료 (로그인 화면 실제 동작)
- /api/chat 최소 기능(SAVE/FIND) 연결 준비
```

### 2️⃣ 기술 POC (병행, 3일)

```bash
# 검증 항목
1. Gemini Structured Output(JSON) 테스트
   - invalid/incomplete 응답 케이스 확인
   - 스키마 기반 출력 안정성 확인

2. Supabase Vector 쿼리
   - pgvector 인덱스 성능
   - 유사도 검색 정확도

3. NextAuth.js Google OAuth
   - 로컬 환경 연동
   - 세션 관리 확인
```

### 3️⃣ 프로젝트 셋업 (즉시)

```bash
# Week 1
1. Next.js 16+ 프로젝트(현 레포) 기준으로 셋업
2. shadcn/ui 초기화
3. Prisma + Supabase 연결
4. NextAuth.js 설정
5. 환경 변수 설정

# 목표
- 로그인 화면 동작
- DB 연결 확인
- LLM API 테스트 완료
```

---

## 💰 예상 비용 (MVP, 사용자 100명 기준) — 85% 절감 ✅

```yaml
Gemini 2.0 Flash (Google):
    - 무료 티어: 월 150만 토큰 (사용자 100명 충분)
    - 초과 시: ~$10-15/월
    - Fallback (Groq): $0 (무료 티어 일 14.4K req)

Supabase:
    - Free Tier: 500MB (초기 충분)
    - 확장 시: $25/월 (Pro Plan)

Vercel:
    - Hobby: $0 (개인 프로젝트)
    - 확장 시: $20/월 (Pro)

Upstash Redis:
    - Free Tier: 10K 요청/일 (Rate limiting)

Sentry:
    - Free Tier: 5K 에러/월

총 예상: $0-15/월 (초기) ✅, $35-60/월 (확장)
→ 초기 비용을 낮춘 구성(무료 티어 적극 활용)
```

---

## 📞 연락처 & 리소스

### 외부 문서

- [Gemini API 문서](https://ai.google.dev/gemini-api/docs)
- [Gemini API: Structured output(JSON)](https://ai.google.dev/gemini-api/docs/structured-output)
- [Supabase Vector](https://supabase.com/docs/guides/ai/vector-columns)
- [NextAuth.js](https://next-auth.js.org/)
- [Prisma PostgreSQL](https://www.prisma.io/docs/orm/overview/databases/postgresql)
- [shadcn/ui](https://ui.shadcn.com/)

### 주요 의사결정

- **인증**: 소셜 로그인(Google)만, 이메일 로그인 제외
- **벡터 DB**: Supabase Vector (서버리스, 관리 불필요)
- **음성 입력**: Phase 2로 연기 (MVP는 텍스트만)
- **구독 시스템**: Phase 3로 연기 (MVP는 무료)

---

**문서 버전**: 1.0  
**최종 업데이트**: 2026-01-11  
**다음 마일스톤**: 디자인 킥오프 (1월 2주)
