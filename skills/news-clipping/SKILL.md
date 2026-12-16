---
name: news-clipping
description: 딥테크·벤처투자 뉴스를 10종 카테고리로 분류하고 동일 사건 중복 기사를 병합하여 투자 시사점을 정리하는 스킬
---

# Skill: `news-clipping`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
투자심사본부 RA의 일간·주간 뉴스클리핑 반복 업무를 표준화하여 사건 단위 요약과 투자 리서치 시사점을 산출합니다.

## 사용 조건
- 주간 뉴스클리핑 보고서 작성, `data/news.json` 업데이트, `09. News Intelligence` 관리 시 사용합니다.

## 입력값
- `date_range`, `target_sectors`, `raw_articles` (제목·발표일·매체·URL·핵심 사실)

## 필요한 자료 및 사용 도구
- 검증된 뉴스 원문 링크 및 `data/news.json`
- 도구: `automations/n8n/01_news_clipping_digest.json`, `src/lib/memo-report-generator.ts`

## 작업 절차
1. 동일 사건을 다룬 복수 기사를 `eventId` 기준으로 묶어 `duplicateCount`만 기록하고 중복 행을 제거한다.
2. 10개 표준 분류(신규 투자 유치, 기술 개발, 신제품, 주요 고객, 파트너십, M&A, 사업 확장, 재무 이슈, 정책/규제, 경쟁사)로 태깅한다.
3. 원문 기사 전문을 복제하지 않고 핵심 사실 2줄 요약 + CVC 투자 리서치 관점 시사점을 작성한다.

## 출력 형식
- `NewsItem` JSON 배열 및 주간 뉴스클리핑 Markdown/HTML 보고서

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 기사 발표일(`publishedDate`)과 실제 사건일(`eventDate`) 구분, 원문 URL 포함, 저작권 전문 복사 금지.
- **자료 부족 처리:** 외부 API 미연동 오프라인 환경에서는 자동 실시간 수집이라고 표기하지 않는다.
