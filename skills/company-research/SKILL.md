---
name: company-research
description: 기업 개요·핵심 기술·투자 이력·출처를 공개 자료 기반으로 구조화하고 누락 항목을 식별하는 CVC 리서치 스킬
---

# Skill: `company-research`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
딥테크 투자 검토 대상 기업의 공식 홈페이지, 보도자료, 공시 및 제3자 보도를 교차 조사하여 `data/companies.json` 표준 스키마로 구조화합니다.

## 사용 조건
- 신규 스타트업 발굴 또는 기존 등록 기업의 최신 사업·투자 현황 업데이트 요청 시 사용합니다.
- 비공개 내부 정보나 추측성 매출·기업가치 생성이 금지되는 환경에서 적용합니다.

## 입력값
- `company_name` (필수): 영문/한글 공식 기업명
- `sector` (선택): 5대 핵심 연구 분야 (`AI 및 Physical AI`, `로보틱스`, `산업 자동화`, `반도체`, `에너지`)
- `official_url` (선택): 공식 홈페이지 URL

## 필요한 자료 및 사용 도구
- 공식 홈페이지, 공식 보도자료, DART/SEC EDGAR 공시, 신뢰 가능한 기술·투자 매체 보도
- 도구: 웹 검색 도구, `scripts/build_verified_database.py`, `src/lib/data-quality.ts`

## 작업 절차
1. 공식 홈페이지에서 본사, 설립연도, 핵심 제품, 해결 문제, 고객군을 확인한다.
2. 제3자 기술·투자 매체 2곳 이상과 교차 검증하여 투자 라운드, 금액(원통화), 발표일, 투자사를 추출한다.
3. 확인된 사실과 분석자 해석을 분리하고, 모든 출처를 `data/sources.json`에 `SRC-XXX`로 등록한다.
4. 확인되지 않은 매출·기업가치·성능 지표는 `null`/`N/A`로 두고 `missingInfo` 배열에 기록한다.
5. 기존 `companies.json`과 기업명 중복 검사를 수행한 뒤 반영한다.

## 출력 형식
- `Company` JSON 레코드 + 연결된 `SourceItem` 레코드 + 누락 항목(DD 질문) 목록

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 모든 기업에 최소 1개 이상 유효한 `sourceId` 연결, 원통화 명시, 라운드 금액과 누적 금액 분리.
- **자료 부족 처리:** 공식 출처가 없거나 수치 충돌이 해소되지 않으면 `dataReliability: "Low"` 및 `verificationStatus: "unverified_offline"`로 표시하고 임의 추정하지 않는다.
