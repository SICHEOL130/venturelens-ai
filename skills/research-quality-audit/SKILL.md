---
name: research-quality-audit
description: 데이터베이스와 보고서의 출처 존재, 최신성, 수치 충돌, 누락 항목, 사실/가정 구분을 자동 감사하는 품질 검증 스킬
---

# Skill: `research-quality-audit`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
AI 또는 리서처가 작성한 기업 데이터와 보고서의 신뢰성을 배포·제출 전 결정론적 규칙으로 자동 검수합니다.

## 사용 조건
- 신규 데이터 반영 후, 투자 검토서·산업분석 보고서 생성 직후, 정기 데이터 품질 점검 시 실행합니다.

## 입력값
- `data/*.json` 경로 또는 생성된 보고서 Markdown 텍스트

## 필요한 자료 및 사용 도구
- `data/companies.json`, `data/funding-rounds.json`, `data/sources.json`
- 실행 스크립트: `skills/research-quality-audit/scripts/audit_db.py`, `src/lib/data-quality.ts`

## 작업 절차
1. 모든 기업·라운드·뉴스의 `sourceId`가 `sources.json`에 실존하는지 참조 무결성을 검사한다.
2. 기업 중복, 라운드 중복, 단일 라운드 금액 > 누적 금액 등의 수치 충돌을 탐지한다.
3. 발표일 기준 24개월을 초과한 오래된 출처(`staleSourceIds`)를 식별한다.
4. 핵심 10개 항목의 완성도와 미공개(N/A) 비율을 계산해 감사 리포트를 출력한다.

## 출력 형식
- JSON 감사 요약 + 경고 목록 (`sourceCoveragePct`, `numericConflictCount`, `staleSourceIds`)

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 깨진 출처 링크 `0건`, 수치 충돌 `0건`, 중복 라운드 `0건`.
- **오류 처리:** 충돌 발견 시 자동 덮어쓰기하지 않고 해당 `companyId`/`roundId`를 보고해 사람이 원문 대조 후 수정하도록 한다.
