---
name: industry-research
description: 5대 딥테크 산업의 밸류체인, 시장 규모(출처·기준연도 분리), 성장 요인 및 리스크를 구조화하는 산업 분석 스킬
---

# Skill: `industry-research`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

## 작업 목적
특정 딥테크 산업의 밸류체인, 세그먼트별 공개 시장 규모, 진입 장벽, 공급망 및 주요 기업 포지셔닝을 구조화합니다.

## 사용 조건
- 신규 산업 섹터 조사, LP 대상 산업 동향 보고서 작성, `data/industry-data.json` 확장 시 사용합니다.

## 입력값
- `sector_name` (필수): 조사 대상 산업명
- `focus_subsector` (선택): 예) Physical AI 기반 물류 트레일러 하역 로봇
- `region` (선택, 기본값 Global)

## 필요한 자료 및 사용 도구
- 시장조사기관 공개 요약(Interact Analysis, IFR 등), 정부·학회 통계, 상장 피어 공시(SEC/DART)
- 도구: 웹 검색 도구, `src/lib/memo-report-generator.ts`

## 작업 절차
1. 산업 경계와 밸류체인(SW/인지 → 특화 하드웨어 → 통합 시스템)을 3단계 이상으로 정의한다.
2. 공개 시장 규모는 조사기관, 기준연도, 전망연도, 지역, 시장 정의를 함께 기록한다.
3. 정의가 다른 시장 통계를 임의로 합산하지 않고 별도 행으로 분리한다.
4. 성장 요인, 진입 장벽, 주요 고객군, 상용화 단계, 리스크를 정리하고 해당 섹터 기업을 매핑한다.

## 출력 형식
- `IndustrySector` JSON 객체 및 Markdown 산업 동향 브리프

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 시장 규모 항목마다 `agency`, `baseYear`, `definition`, `sourceId` 필수 포함.
- **자료 부족 처리:** 단일 기관 공개 통계가 없으면 `marketSizes: []`로 두고 임의 TAM을 생성하지 않는다(사용자 가정 시뮬레이션과 엄격 분리).
