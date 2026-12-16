# 데이터 출처 및 검증 기준 (`SOURCE_VERIFICATION.md`)

> **최종 확인일:** 2026-12-16 | **등록 출처:** 35건 | **출처 ID 등록률:** 100.0% | **개별 원문 URL 비율:** 94.3% (33/35) | **교차검증 등록 출처 비율:** 88.6% (31/35) | **교차검증 출처 보유 기업 비율:** 90.9% (20/22)

> **지표 해석 유의사항:** "교차검증 출처 보유 기업 비율(90.9%)"은 교차검증 상태(`verified_cross_checked`)로 등록된 개별 원문·공시 출처를 1건 이상 보유한 기업의 비율을 의미하며, 기업 프로필 내 모든 개별 사실의 100% 외부 검증 정확도를 의미하지 않습니다.

## 1. 출처 분류 체계 및 URL 입도(`urlGranularity`) 기준
- **공식 자료 (`official_company`, `official_release`, `official_posting`, `regulatory_filing`):** 기업 공식 보도자료(GlobeNewswire·Business Wire·공식 뉴스룸/블로그), SEC EDGAR Form 10-K 직접 공시(`0001837240-26-000049`), 대학 채용공고
- **독립 제3자 자료 (`third_party_media`, `research_report`):** 기술·투자 전문 매체(TechCrunch, SiliconANGLE, The Robot Report, Robotics 24/7, FinSMEs, ZDNet Korea, 블로터, 한겨레, TheElec, World Nuclear News 등), 시장조사기관(Interact Analysis 원문, IFR)
- **URL 입도 분리 (`urlGranularity`):**
  - `direct_article` (32건): 개별 기사·보도자료·블로그·채용공고 딥링크
  - `official_filing` (1건): SEC EDGAR Form 10-K 직접 공시 인덱스 (`SRC-018`)
  - `product_or_archive` (1건): 뉴스 아카이브 (`SRC-013` FemtoMetrix `/news`) — 교차검증 제외
  - `homepage_only` (1건): 공식 포트폴리오 확인용 홈페이지 (`SRC-001` 두산인베스트먼트) — 교차검증 제외

## 2. 검증 및 정직성 규칙
1. **원문 교차확인 (`verified_cross_checked`, 31건):** 개별 원문·공시 URL을 직접 확인하고, 2개 이상 독립 매체·공시로 사실 교차 확인을 마친 출처.
2. **단독 원문확인 (`verified_single_source`, 2건):** 개별 원문 URL은 확인했으나 단독 출처인 항목(`SRC-002` 고려대 채용공고, `SRC-016` Flexcompute 2021 단독 릴리즈 — 두산 개별 집행 조건 미공개).
3. **부분 확인 (`partial_archive_only`, 2건):** 홈페이지·아카이브 수준만 확인된 항목(`SRC-001`, `SRC-013`) — 교차검증에서 제외.
4. **오프라인 신규 추가 출처 (`unverified_offline`):** 실시간 HTTP 접속 검증이 불가능한 오프라인 환경에서는 신규 추가 링크를 자동으로 정상 표기하지 않고 `unverified_offline`으로 관리.
5. **최신성 감사:** 기준일(2026-12-16)로부터 24개월을 초과한 출처는 `staleSourceIds`(10건)로 자동 표시해 최신 라운드 재확인 유도.
6. **저작권 준수:** 외부 기사 및 조사 보고서 전문을 저장소에 복제하지 않으며, 핵심 사실 요약과 클릭 가능한 원문 URL만 기록.
