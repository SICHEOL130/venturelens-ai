---
name: investment-memo
description: 검증된 기업·투자·평가·시너지·출처 데이터를 조합해 14개 섹션 표준 투자 검토서 초안을 생성하는 스킬
---

# Skill: `investment-memo`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
투자심사역 및 RA가 1차 투자 검토에 활용할 수 있는 14개 표준 섹션의 출처 연결형 투자 검토서(Investment Memo)를 생성합니다.

## 사용 조건
- 특정 기업에 대한 투자 검토 초안 작성, `11. Investment Memo` 또는 에이전트 보고서 생성 요청 시 사용합니다.

## 입력값
- `company_id` (필수), `evaluation_weights` (선택, 합계 100% 검증 필수)

## 필요한 자료 및 사용 도구
- `companies.json`, `funding-rounds.json`, `sources.json`, `cvc-affiliates.json`
- 도구: `src/lib/memo-report-generator.ts` (`generateInvestmentMemo`), `src/lib/evaluation.ts`

## 작업 절차
1. 대상 기업의 프로필, 투자 이력, 가중평가 점수(확인 가능 항목 기준 + 근거 확보율), CVC 시너지 가설을 호출한다.
2. 14개 필수 섹션(Executive Summary ~ 참고자료 및 출처)을 누락 없이 구성한다.
3. 미공개 재무·성능·고객 계약 항목은 임의로 채우지 않고 12번 '추가 실사 질문'으로 분리한다.
4. 확정적 투자 추천 대신 '검토 우선순위 및 추가 확인 사항' 중심으로 종합 의견을 작성한다.

## 출력 형식
- 14섹션 Markdown / HTML / PDF 인쇄용 문서

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 14개 섹션 전수 포함, 연결 출처 ID 명시, 수익률 보장 표현 0건.
- **자료 부족 처리:** 근거 확보율 60% 미만 기업은 '정보 부족 — 1차 사실 확인 선행 필요' 경고를 상단에 표기한다.
