# 빠빅 - 프리랜서 시간 추적 & 인보이스 관리

빠빅은 프리랜서와 소규모 팀을 위한 통합 시간 추적 및 인보이스 관리 애플리케이션입니다. 타이머에서 인보이스까지 한 앱에서 모든 과정을 처리할 수 있습니다.

## 주요 기능

### 📊 대시보드
- 총 수익 및 미수금 현황
- 고객 수 및 프로젝트 통계
- 이번 달 작업 시간 현황
- 최근 인보이스 5개 미리보기

### 👥 고객 관리
- 고객 정보 추가 및 관리
- 고객별 시간당 요금 설정
- 고객별 인보이스 이력 조회

### 📋 프로젝트 관리
- 프로젝트 생성 및 상태 관리
- 진행 중, 완료, 보류 상태 필터링
- 프로젝트별 예산 설정 및 추적

### ⏱️ 시간 추적
- 빠른 타이머 기능 (시작/정지/초기화)
- 수동 시간 입력
- 날짜별 시간 기록 그룹화
- 미청구/청구 상태 추적

### 📄 인보이스 관리
- 초안/발송됨/결제완료 상태 관리
- 항목별 수량 및 단가 입력
- 미청구 시간 자동 추가
- 인보이스 미리보기 및 PDF 인쇄
- 발송일/결제일 자동 기록

### 💰 수익성 분석
- 총 수익 집계 (결제된 인보이스)
- 미수금 추적 (발송/미결제 인보이스)
- 월별 작업 시간 통계
- 고객별 프로젝트 현황

## 기술 스택

| 분야 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 |
| 언어 | TypeScript |
| UI 컴포넌트 | shadcn/ui |
| 스타일링 | Tailwind CSS |
| 데이터베이스 | SQLite |
| ORM | Drizzle ORM |
| 상태 관리 | React Hooks |

## 설치 방법

### 요구사항
- Node.js 18.17 이상
- npm 또는 yarn

### 설치 단계

```bash
# 저장소 클론
git clone https://github.com/YOUR_USERNAME/quick-bill.git
cd quick-bill

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열면 애플리케이션이 실행됩니다.

## 실행 방법

### 개발 모드
```bash
npm run dev
```
`http://localhost:3000`에서 실시간 핫 리로드와 함께 실행됩니다.

### 프로덕션 빌드
```bash
npm run build
npm start
```

### 타입 체크
```bash
npx tsc --noEmit
```

## 프로젝트 구조

```
quick-bill/
├── src/
│   ├── app/
│   │   ├── api/              # API 라우트
│   │   │   ├── clients/      # 고객 API
│   │   │   ├── projects/     # 프로젝트 API
│   │   │   ├── time-entries/ # 시간 기록 API
│   │   │   ├── invoices/     # 인보이스 API
│   │   │   └── stats/        # 통계 API
│   │   ├── clients/          # 고객 페이지
│   │   ├── projects/         # 프로젝트 페이지
│   │   ├── time-entries/     # 시간 기록 페이지
│   │   ├── invoices/         # 인보이스 페이지
│   │   ├── layout.tsx        # 루트 레이아웃 (사이드바)
│   │   └── page.tsx          # 대시보드
│   ├── db/
│   │   ├── schema.ts         # Drizzle 스키마
│   │   └── index.ts          # 데이터베이스 연결
│   └── components/ui/        # shadcn/ui 컴포넌트
├── package.json
└── tsconfig.json
```

## API 엔드포인트

### 고객 API
- `GET /api/clients` - 모든 고객 조회
- `POST /api/clients` - 새 고객 생성
- `GET /api/clients/[id]` - 특정 고객 조회
- `PUT /api/clients/[id]` - 고객 정보 수정
- `DELETE /api/clients/[id]` - 고객 삭제

### 프로젝트 API
- `GET /api/projects` - 모든 프로젝트 조회 (쿼리: clientId, status)
- `POST /api/projects` - 새 프로젝트 생성
- `GET /api/projects/[id]` - 특정 프로젝트 조회
- `PUT /api/projects/[id]` - 프로젝트 수정
- `DELETE /api/projects/[id]` - 프로젝트 삭제

### 시간 기록 API
- `GET /api/time-entries` - 모든 시간 기록 조회 (쿼리: projectId, isInvoiced)
- `POST /api/time-entries` - 새 시간 기록 생성
- `PUT /api/time-entries/[id]` - 시간 기록 수정
- `DELETE /api/time-entries/[id]` - 시간 기록 삭제

### 인보이스 API
- `GET /api/invoices` - 모든 인보이스 조회 (쿼리: clientId, status)
- `POST /api/invoices` - 새 인보이스 생성
- `GET /api/invoices/[id]` - 특정 인보이스 조회
- `PUT /api/invoices/[id]` - 인보이스 수정
- `DELETE /api/invoices/[id]` - 인보이스 삭제

### 통계 API
- `GET /api/stats` - 통계 조회 (totalRevenue, pendingAmount, totalClients, totalProjects, totalHours)

## 데이터베이스

SQLite 데이터베이스를 사용하며, 프로젝트 루트에 `quickbill.db` 파일이 생성됩니다.

### 주요 테이블
- **clients**: 고객 정보
- **projects**: 프로젝트 관리
- **time_entries**: 시간 기록
- **invoices**: 인보이스
- **invoice_items**: 인보이스 항목

## 사용자 가이드

### 1. 고객 추가
1. 좌측 메뉴에서 "고객" 클릭
2. "새 고객 추가" 버튼 클릭
3. 고객 정보 입력 (이름, 이메일, 회사, 시간당 요금)
4. 추가 버튼 클릭

### 2. 프로젝트 생성
1. 좌측 메뉴에서 "프로젝트" 클릭
2. "새 프로젝트" 버튼 클릭
3. 고객 선택 및 프로젝트 정보 입력
4. 생성 버튼 클릭

### 3. 시간 기록
1. 좌측 메뉴에서 "시간 기록" 클릭
2. "시간 기록 추가" 버튼 클릭
3. 타이머 사용 또는 수동 입력
4. 프로젝트 선택 및 설명 입력
5. 저장 버튼 클릭

### 4. 인보이스 생성
1. 좌측 메뉴에서 "인보이스" 클릭
2. "새 인보이스" 버튼 클릭
3. 고객 및 항목 정보 입력
4. "초안 저장" 또는 "저장 후 발송" 선택

### 5. 인보이스 관리
1. 인보이스 목록에서 "보기" 버튼 클릭
2. 상태 변경 (초안 → 발송됨 → 결제완료)
3. PDF 다운로드 (인쇄 기능 활용)

## 라이선스

MIT

## 문의

질문이나 피드백은 이슈를 통해 등록해주세요.
