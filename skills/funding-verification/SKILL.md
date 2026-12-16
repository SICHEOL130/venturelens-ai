---
name: funding-verification
description: 스타트업 투자 라운드 금액·통화·발표일·투자사를 교차 검증하고 중복 라운드와 기업가치 혼동을 방지하는 스킬
---

# Skill: `funding-verification`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
여러 기사에서 반복 보도된 투자 소식을 단일 라운드(`roundId`)로 중복 제거하고, 단일 라운드 금액·누적 투자금·기업가치를 정확히 분리 검증합니다.

## 사용 조건
- 신규 투자 유치 기사 수집, `data/funding-rounds.json` 갱신, 경쟁사 펀딩 비교표 작성 전 필수 실행합니다.

## 입력값
- `company_id` (필수), `candidate_articles` (발표일·금액·통화·투자사 초안)

## 필요한 자료 및 사용 도구
- 공식 보도자료(GlobeNewswire, Business Wire, 기업 블로그) 및 독립 투자 매체 보도
- 도구: `src/lib/data-quality.ts` (`detectDuplicateRounds`, `calculateDataQuality`)

## 작업 절차
1. 동일 기업의 `(stage, announcedDate)` 기준으로 중복 보도 기사를 하나의 `roundId`로 통합한다.
2. 단일 라운드 금액(`amount`), 누적 투자금(`totalDisclosedFunding`), 기업가치(`postValuationUsdM`)를 분리 입력한다.
3. 원통화(`USD`/`KRW`/`JPY`)를 우선 저장하고, 비교용 USD 환산 시 `fxReference.baseDate` 기준 환율을 명시한다.
4. `latestRoundAmount <= totalDisclosedFunding` 정합성을 검증한다.

## 출력 형식
- 검증된 `FundingRound` JSON 배열 및 수치 충돌 검사 리포트

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 중복 라운드 `0건`, 수치 충돌 `0건`, 출처 1건 이상 연결.
- **자료 부족 처리:** 금액 비공개 라운드는 `amount: null`로 기록하고 추정 금액을 넣지 않는다.
