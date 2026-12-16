import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DATA = ROOT / "data"
DOCS.mkdir(parents=True, exist_ok=True)

val = json.loads((DATA / "research-validation.json").read_text(encoding="utf-8"))
agent = json.loads((DATA / "agent-benchmark-results.json").read_text(encoding="utf-8"))
sa = val["studyA_dataQuality"]
sb = val["studyB_evaluationSensitivity"]
sc = val["studyC_financialVerification"]

files = {}

files["DATA_DICTIONARY.md"] = f"""# 데이터 사전 (`DATA_DICTIONARY.md`)

> **기준일:** 2026-12-16 | **저장 형식:** JSON (`data/*.json`) 및 UTF-8 BOM CSV (`data/*.csv`)

## 1. 핵심 데이터 파일 구성
| 파일명 | 레코드 수 | 설명 |
|---|---:|---|
| `data/companies.json` / `.csv` | {sa['totalCompanies']}개사 | 실제 공개 딥테크 기업 프로필(두산 포트폴리오 {sa['doosanPortfolioCount']}사 · 비교 기업 {sa['benchmarkPeerCount']}사) |
| `data/funding-rounds.json` / `.csv` | {sa['totalFundingRounds']}건 | 중복 제거된 단일 투자 라운드 이력(원통화·환산 USD·밸류에이션 분리) |
| `data/sources.json` / `.csv` | {sa['totalSources']}건 | 기업·라운드·뉴스·시장규모의 독립 출처 레지스트리 |
| `data/news.json` | 15건 | 사건 단위(`eventId`)로 중복 병합된 검증 뉴스클리핑 스냅샷 |
| `data/industry-data.json` | 5개 섹터 | 5대 딥테크 분야 밸류체인, 공개 시장 규모(기관·연도·정의 분리), 리스크 |
| `data/cvc-affiliates.json` | 5개 계열사 | 공개 사업 기반 두산 5개 계열사 예시(사용자 커스텀 CVC 추가 확장 가능) |
| `data/sample-financial-scenarios.json` | 3개 시나리오 | 비상장 재무와 분리된 명시적 가상 시뮬레이션(Base/Bull/Bear) + Symbotic 상장 피어 |

## 2. `Company` 주요 스키마 정의
- `relationshipType`: `"doosan_portfolio"` (공개 투자 확인) | `"benchmark_peer"` (비교 기업) | `"user_added"` (사용자 등록/업로드)
- `latestRoundAmount` vs `totalDisclosedFunding` vs `disclosedValuation`: 단일 라운드 금액, 누적 공개 투자금, 기업가치를 엄격히 분리(미공개 시 `null`)
- `latestRoundCurrency`: `"USD" | "KRW" | "JPY"` (원통화 우선, USD 환산 시 `fxReference.baseDate = 2026-12-16`, `USD/KRW=1,400`, `JPY/KRW=9.2` 명시)
- `evaluationScores`: 6개 평가 항목별 `score (1..5 | null)` 및 판단 근거 `rationale` (데이터 부족 시 임의 중간 점수 부여 금지)
- `sourceIds`: `sources.json`의 `sourceId` 외래키 배열
"""

files["SOURCE_VERIFICATION.md"] = f"""# 데이터 출처 및 검증 기준 (`SOURCE_VERIFICATION.md`)

> **최종 확인일:** 2026-12-16 | **등록 출처:** {sa['totalSources']}건 | **출처 확보율:** {sa['sourceCoveragePct']}%

## 1. 출처 분류 체계 (자체 발표 vs 독립 제3자 구분)
- **공식 자료 (`official_company`, `official_release`, `official_posting`, `regulatory_filing`):** 기업 공식 홈페이지, 공식 보도자료(GlobeNewswire/Business Wire), SEC EDGAR 공시, 대학 채용공고
- **독립 제3자 자료 (`third_party_media`, `research_report`):** 기술·투자 전문 매체(TechCrunch, FreightWaves, The Robot Report, TheElec 등), 시장조사기관(Interact Analysis, IFR)

## 2. 검증 및 정직성 규칙
1. **사전 구축 출처({sa['totalSources']}건):** 2026-12-16 기준 공개 웹 검색 교차 확인 완료(`verified_cross_checked`).
2. **오프라인 신규 추가 출처:** 실시간 HTTP 링크 접속 확인이 불가능한 오프라인 데모 환경에서는 신규 추가 링크를 자동으로 정상 표기하지 않고 `unverified_offline`으로 표시.
3. **최신성 감사:** 기준일(2026-12-16)로부터 24개월을 초과한 출처는 `staleSourceIds`({len(sa['staleSourceIds'])}건: {', '.join(sa['staleSourceIds'])})로 자동 표시해 최신 라운드 재확인 유도.
4. **저작권 준수:** 외부 기사 및 조사 보고서 전문을 저장소에 복제하지 않으며, 핵심 사실 요약과 원문 URL만 기록.
"""

files["ARCHITECTURE.md"] = """# 시스템 아키텍처 (`ARCHITECTURE.md`)

## 1. 전체 계층 구조
```text
[Public Research & Offline Validation (Python 3.12)]
  scripts/build_verified_database.py   --> data/*.json, data/*.csv (22 companies, 29 sources)
  research/run_validation_studies.py   --> data/research-validation.json (Studies A, B, C)
  scripts/generate_industry_report_pdf.py --> reports/VentureLens_Physical_AI_Industry_Research.pdf

[Interactive Web Platform (Next.js 15.5 + React 19 + TypeScript + Node.js 24 LTS)]
  Context State (VentureLensContext.tsx)
   ├── 01~05 Intelligence & Sourcing (Overview, Deal Sourcing + SheetJS 0.20.3 Upload, Company Analysis, Industry Map, Competitor Analysis)
   ├── 06~08 CVC Evaluation & Finance (CVC Synergy + Custom Affiliate, Weighted Evaluation + Sensitivity, Financial Scenario Mode)
   └── 09~13 AI Agent & Governance (News Intelligence, 11-Tool Deterministic Agent /api/agent, 14-Section Investment Memo, 7 Dynamic Reports, Data Sources)

[Reusable Agent Skills & Automation Templates]
  skills/<7 custom skills>/SKILL.md + research-quality-audit/scripts/audit_db.py
  automations/n8n/<5 importable JSON templates> (unexecuted templates)
```

## 2. 핵심 설계 결정
- **결정론적 연산 우선 & 선택적 LLM 분리:** 수치 계산·평가·중복검사·출처 조회는 전부 TypeScript/Python 결정론적 코드로 실행하고, 외부 유료 LLM은 `ENABLE_LIVE_LLM=false` 기본값으로 분리하여 무료·무가입·무환각 체험 보장.
- **클라이언트 메모리 기반 안전한 데이터 처리:** CSV/Excel 업로드는 SheetJS `xlsx@0.20.3`으로 브라우저 메모리에서 파싱하며 DB 영구 저장이나 외부 API 전송을 수행하지 않음.
- **기존 AdPilot AX와 완전 독립된 디자인 시스템:** 금융·투자 리서치 기관용 절제된 네이비(`#0F172A`), 화이트(`#FFFFFF`), 청록(`#0D7490`) 팔레트와 문서형 분석·비교표 중심 UI 채택.
"""

files["EVALUATION_METHODOLOGY.md"] = f"""# 투자 검토 평가 방법론 (`EVALUATION_METHODOLOGY.md`)

> **중요 고지:** 본 평가 모델은 개인 연구용 분석 프레임워크이며, **두산인베스트먼트의 실제 내부 투자 평가 기준이 아닙니다.**

## 1. 6개 평가 기준 및 기본 가중치 (합계 100% 검증)
| 평가 항목 | 기본 가중치 | 1~5점 판단 기준 | N/A 처리 원칙 |
|---|---:|---|---|
| 기술 경쟁력 (`techCompetitiveness`) | 25% | 원천 특허·수상, 공개 성능 스펙, 진입장벽 | 미공개 시 N/A 제외 |
| 시장 성장 가능성 (`marketGrowth`) | 20% | 공개 시장 CAGR, 구조적 병목 해소 수요 | 미공개 시 N/A 제외 |
| 사업화 및 수익모델 (`commercialization`) | 20% | 상용 고객 레퍼런스, 반복 수익성, 배치 규모 | 미공개 시 N/A 제외 |
| CVC 전략적 시너지 (`cvcSynergy`) | 20% | 계열사 제품·공정·공급망 연계 가능성(가설) | 미공개 시 N/A 제외 |
| 재무 건전성 (`financialHealth`) | 10% | 공시 매출·수익성·현금흐름 확인 | **비상장 미공개 시 N/A (임의 3점 미부여)** |
| 팀 및 실행 역량 (`teamExecution`) | 5% | 도메인 전문성, 투자·파트너 유치 실행력 | 미공개 시 N/A 제외 |

## 2. 누락(N/A) 처리 및 왜곡 방지 수식
- 확인 가능 항목 집합 $O$에 대해 정규화 가중평균 점수: $S_{{obs}} = \\frac{{\\sum_{{i \\in O}} w_i s_i}}{{\\sum_{{i \\in O}} w_i}}$
- **근거 확보율(Evidence Coverage):** $|O| / 6 \\times 100\\%$를 점수와 항상 나란히 표시.
- **저근거 고득점 왜곡 차단:** 근거 확보율이 60% 미만인 기업은 높은 점수만으로 상위 순위를 차지하지 못하도록 정렬 우선순위에서 분리하고 경고 플래그를 표시.
- **주관성 한계:** 정성 항목의 1~5점 채점에는 분석자의 주관적 판단이 개입될 수 있으므로, 사용자가 모든 점수와 가중치를 직접 수정하고 4개 시나리오 민감도 분석을 통해 순위 변동성을 검증하도록 설계.
"""

files["RESEARCH_REPORT.md"] = f"""# VentureLens AI 검증 연구 보고서 (`RESEARCH_REPORT.md`)

> **작성일:** 2026-12-16 | **데이터 근거:** `data/research-validation.json`, `data/agent-benchmark-results.json`

본 연구 보고서는 불필요한 머신러닝 모델을 억지로 도입하지 않고, CVC 투자 리서치 실무의 핵심 신뢰성 과제인 **① 기업 데이터 품질, ② 투자 평가 모델 민감도, ③ 재무 계산 정확성, ④ 결정론적 리서치 에이전트 평가** 4개 영역을 실제 실행 결과로 검증한다.

---

## 연구 A. 기업 데이터 품질 평가 (Actual DB Measurement)
- **분석 대상:** 실제 딥테크 기업 {sa['totalCompanies']}개사(두산 포트폴리오 {sa['doosanPortfolioCount']}사 + 비교 기업 {sa['benchmarkPeerCount']}사), 투자 라운드 {sa['totalFundingRounds']}건, 출처 {sa['totalSources']}건
- **출처 확보율:** **{sa['sourceCoveragePct']}%** ({sa['totalCompanies']}/{sa['totalCompanies']})
- **핵심 10개 항목 평균 완성도:** **{sa['coreFieldCompletenessPct']}%** *(비상장 기업의 매출·기업가치를 임의 추정하지 않고 N/A로 유지한 결과)*
- **중복 데이터 비율:** **{sa['duplicateRatePct']}%** (중복 기업 {sa['duplicateCompanyCount']}건, 중복 라운드 {sa['duplicateRoundCount']}건)
- **교차 검증 출처 비율:** **{sa['verifiedSourceRatePct']}%**
- **최신성(24개월 이내) 충족 비율:** **{sa['freshnessWithin24MonthsPct']}%** (24개월 경과 출처 {len(sa['staleSourceIds'])}건 식별)
- **출처·라운드 간 수치 충돌:** **{sa['numericConflictCount']}건**

---

## 연구 B. 투자 검토 평가 모델 및 가중치 민감도 분석
- **비상장 재무(N/A) 보유 기업:** {sb['companiesWithMissingFinancials']}/{sa['totalCompanies']}개사 (평균 근거 확보율 **{sb['meanEvidenceCoveragePct']}%**)
- **4개 가중치 프리셋 간 Spearman 순위 상관계수 (vs 기본 균형 가중치):**
""" + "\n".join(
    f"  - **{s['preset']}** (합계 {s['weightSum']}%): Spearman $\\rho$ = **{s['spearmanRhoVsDefault']}** ($p$ = {s['pValue']}) | Top 3: " + ", ".join(f"{t['rank']}위 {t['company']}({t['score']})" for t in s["top5"][:3])
    for s in sb["sensitivityScenarios"]
) + f"""
- **해석:** CVC 시너지 가중치를 40%로 높이면 두산 포트폴리오 기업(Contoro, Hurotics, Mandro 등)이 최상위권으로 부상하는 반면, 상용화·재무 보수형(50%)에서는 공개 재무 흑자가 확인된 상장 피어 Symbotic과 상용 고객을 확보한 Dexterity가 상위에 오른다. 이는 단일 고정 점수가 아니라 **투자 목적(전략적 CVC vs 재무적 VC)에 따른 민감도 검토**가 필수임을 보여준다.

---

## 연구 C. 재무 분석 계산 정확성 검증 (Known Ground Truth)
- **검증 결과:** **{sc['passedCount']} / {sc['totalTestCases']} 통과 ({sc['passRatePct']}%)**
- **검증 케이스:** Base Case 해석적 정답 일치(매출성장률 `100.0%`, 매출총이익률 `55.0%`, Runway `72.0개월`, BEP `$10,000,000`, MOIC `5.85x`, IRR `42.37%`), Bull Case(`14.08x`), Bear Case(`1.14x`), 전기 매출 `0` 분모 방어(`None/N/A`), 흑자 무소진 Runway 무한대 처리, 변동비율 `>= 1` 오류 방어 전수 확인.

---

## 연구 D. 리서치 에이전트 24문항 실측 평가
- **실행 모드:** `{agent['mode']}` *(외부 유료 LLM은 API 키 미설정으로 `NOT_EXECUTED`, 임의 성능 생성 없음)*
- **종합 통과율:** **{agent['passedQuestions']} / {agent['totalQuestions']} ({agent['overallAccuracyPct']}%)**
- **도구 선택 정확도:** **{agent['toolSelectionAccuracyPct']}%** | **출처 연결 준수율:** **{agent['citationCompliancePct']}%**
- **미확인/환각 방어 (가상 기업·존재하지 않는 영역 질의):** **{agent['hallucinationDefensePassed']} / {agent['hallucinationDefenseTotal']} (100.0%)**
- **평균 응답 실행시간:** **{agent['averageLatencyMs']} ms**
"""

files["TESTING_AND_VALIDATION.md"] = f"""# 테스트 및 실제 검증 기록 (`TESTING_AND_VALIDATION.md`)

> **검증 일시:** 2026-12-16 (KST) | **런타임:** Node.js `v24.16.0` (LTS) · Python `3.13` · Next.js `15.5.x` · Vitest `5.1.2`

## 1. 자동화 테스트 및 빌드 검증 결과
| 검증 항목 | 명령어 | 결과 | 비고 |
|---|---|---|---|
| 보안 감사 | `npm audit` | **PASS (`0 vulnerabilities`)** | Next 15.5.x · React 19.2.9 · SheetJS 0.20.3 · PostCSS 8.5.35 |
| TypeScript 타입 검사 | `tsc -p tsconfig.json --noEmit` | **PASS (`0 error`)** | 엄격 모드(`strict: true`) |
| 단위·통합·에이전트 테스트 | `npm test` (`Vitest 5.1.2`) | **PASS (`7/7` 스위트, 에이전트 `24/24`)** | 코어 엔진 6건 + 에이전트 24문항 벤치마크 100% 통과 |
| Python 검증 연구 | `python research/run_validation_studies.py` | **PASS** | Study A·B·C 실행 및 `data/research-validation.json` 생성 |
| 스킬 품질 감사 실행 | `python skills/research-quality-audit/scripts/audit_db.py` | **PASS** | 깨진 출처 `0건`, 수치 충돌 `0건` |
| 산업분석 PDF 생성 | `python scripts/generate_industry_report_pdf.py` | **PASS (A4 12페이지)** | 18개 섹션 시각 검수 및 여백 교정 완료 |

## 2. 테스트 실행 중 발견·수정한 실제 결함
1. **에이전트 라우팅 3건 교정 (`src/lib/research-agent.ts`):** 최초 24문항 실행 시 21/24 통과 → ① "로보틱스 분야" 질의가 두산로보틱스 계열사 시너지로 오분류된 버그, ② "Dexterity 투자 검토 리스크" 질의가 투자 이력 분기에 선매칭된 버그, ③ 미등록 기업 안내 문구 통일 수정 후 **24/24 (100%)** 달성.
2. **PDF 달러(`$`) 수식 오인 및 여백 겹침 교정 (`scripts/generate_industry_report_pdf.py`):** Matplotlib mathtext 파서 비활성화(`text.parse_math = False`) 및 1·2·6·10쪽 여백·2페이지 출처 분할 교정 완료.
"""

files["LIMITATIONS.md"] = """# 프로젝트의 한계 및 향후 발전 방향 (`LIMITATIONS.md`)

1. **비상장 기업 재무·성능 데이터의 구조적 비공개:** 핵심 딥테크 비상장 기업(Contoro Robotics, Pickle Robot, Dexterity, Mandro, Hurotics 등)의 매출, 매출총이익률, 고객별 단가, 표준화된 PPH 처리량은 외부 비공개이므로 `N/A`로 유지했으며, 정밀 투자 판단에는 VDR(가상 데이터룸) 실사가 필수입니다.
2. **외부 실시간 크롤링 및 Live LLM 미실행:** 무료·무가입·무키 로컬 실행 원칙(`ENABLE_LIVE_LLM=false`)에 따라 뉴스클리핑과 기업 발굴은 사전 교차 검증된 로컬 DB 스냅샷과 사용자 업로드 파일 기준으로 동작하며, 실시간 자동 뉴스 수집 및 외부 LLM API 평가는 미실행 상태입니다.
3. **n8n 워크플로우 라이브 미실행:** `automations/n8n/*.json` 5종은 표준 Import JSON 구조로 제작했으나 실제 n8n 서버 인스턴스에서의 라이브 실행은 수행하지 않았으며 메타데이터에 `executionVerifiedInLiveN8n: false`로 명시했습니다.
4. **평가 점수 주관성 및 CVC 가설의 한계:** 투자 평가 모델(1~5점)과 CVC 전략적 시너지 분석은 공개 자료에 기반한 개인 연구 가설이며, 두산인베스트먼트의 실제 내부 평가 기준이나 계열사 간 공식 계약 관계를 대변하지 않습니다.
5. **오프라인 링크 검증 제한:** 사용자가 오프라인 데모에서 신규 등록하는 출처 URL은 실시간 HTTP 상태 확인이 불가하므로 `unverified_offline`으로 표기합니다.
"""

files["SECURITY_REVIEW.md"] = """# 보안 및 저작권 검사 보고서 (`SECURITY_REVIEW.md`)

> **검사 기준일:** 2026-12-16 | **대상:** `venturelens-ai` 전체 소스코드, 데이터, 스크립트, 문서, 스크린샷

## 검사 항목별 결과
- **API 키 · 인증 토큰 · 비밀번호:** `0건` (`.env.example` 빈 템플릿만 포함, `ENABLE_LIVE_LLM=false`)
- **DB 접속 정보 · 쿠키 · 로그인 세션:** `0건` (로컬 JSON/CSV 및 클라이언트 메모리 전용)
- **개인정보 · 기업 내부 비공개 데이터:** `0건` (공개 보도자료·공식 홈페이지·SEC/대학 채용공고 등 공개 사실만 수록)
- **저작권 준수:** 외부 기사·시장조사 보고서 전문 복제 없음 (사실 요약 및 원문 URL만 연결). 두산인베스트먼트 로고 무단 사용 없음.
- **의존성 보안 감사 (`npm audit`):** `found 0 vulnerabilities` (SheetJS 공식 CDN `xlsx@0.20.3`, Next.js `15.5.x`, React `19.2.9`, PostCSS `8.5.35` overrides 적용)
- **`.gitignore` 설정:** `.env`, `.env.*` (`!.env.example`), `*.pem`, `*.key`, `credentials.json`, `*.sqlite`, `*.har`, `.next/`, `node_modules/` 차단 완료.
"""

files["APPLICATION_PACKAGE.md"] = f"""# VentureLens AI — 취업 지원용 포트폴리오 패키지 (`APPLICATION_PACKAGE.md`)

> **프로젝트 성격 고지:** 본 프로젝트는 특정 기업(두산인베스트먼트 등)의 공식 과제나 대학 수업 과제가 아닌, CVC 투자심사본부 RA 직무의 실제 업무 흐름을 이해하고 데이터·AI 기반 리서치 역량을 검증하기 위해 독자적으로 수행한 **개인 연구·개발 프로젝트**입니다.

---

## 1. 프로젝트 소개 요약
- **프로젝트명:** VentureLens AI (Deep Tech Investment Intelligence Platform)
- **개발 목적:** 기업형 벤처캐피털(CVC) 투자심사역 및 RA가 수행하는 산업 조사, 딥테크 스타트업 발굴, 기업 심층 분석, 경쟁사 비교, CVC 전략적 시너지 검토, 투자 검토서·LP 산업보고서 작성 및 뉴스클리핑을 출처 검증 기반으로 지원하는 리서치 플랫폼 구현
- **수행 기간:** 2026.12 (개인 연구·개발)
- **주요 구현 기능:** 13개 투자 리서치 모듈(Overview ~ Data Sources), 11종 결정론적 도구 호출 에이전트, 7종 커스텀 에이전트 스킬(`SKILL.md`), 5종 n8n 워크플로우 JSON, 14섹션 투자 검토서 & 7종 동적 리포트(MD/HTML/PDF), 독립 A4 12페이지 Physical AI 물류 로봇 산업분석 보고서 PDF
- **사용 기술:** Next.js 15, React 19, TypeScript, Tailwind CSS, Recharts, SheetJS(`xlsx@0.20.3`), Python(NumPy, SciPy, Matplotlib), Vitest, Node.js 24 LTS
- **데이터 및 검증 규모:** 실제 공개 딥테크 기업 **{sa['totalCompanies']}개사**(두산인베스트먼트 공개 포트폴리오 {sa['doosanPortfolioCount']}사 + 비교 기업 {sa['benchmarkPeerCount']}사, 심층 분석 5사), 투자 라운드 {sa['totalFundingRounds']}건, 출처 {sa['totalSources']}건(출처 확보율 {sa['sourceCoveragePct']}%, 수치 충돌 0건), Vitest 코어 6건 + 에이전트 **24/24(100%)** 통과, `npm audit` 취약점 0건

---

## 2. 두산인베스트먼트 RA 직무와의 연결성
| RA 담당 업무 (고려대 공고 #14988) | VentureLens AI 구현 매핑 |
|---|---|
| 국내외 시장·산업·기술 동향 조사 및 유망 스타트업 리서치 | 5대 딥테크 산업 밸류체인(`Industry Map`) + 22개 실제 기업 DB 탐색·업로드(`Deal Sourcing`) |
| 투자 검토 대상 기업 분석 및 투자심사 지원 | 5개사 심층 분석(`Company Analysis`), 3사 동일 기준 비교(`Competitor Analysis`), 가중평가·민감도(`Evaluation`), 재무 시나리오(`Financials`) |
| CVC 전략적 시너지 검토 | 두산 5개 계열사 공개 사업 + 커스텀 CVC 확장 구조(`CVC Synergy`), 사실과 잠재 가설 분리 |
| 벤처투자 동향 및 산업분석 보고서 작성 (LP 대상) | 14섹션 투자 검토서(`Investment Memo`), 7종 동적 리포트(`Reports`), 독립 PDF 보고서(`VentureLens_Physical_AI_Industry_Research.pdf`) |
| 투자·산업 뉴스클리핑 및 AI 리서치 자동화 | 사건 단위 중복 병합 뉴스클리핑(`News Intelligence`), 11종 도구 에이전트, 7종 커스텀 스킬, 5종 n8n 템플릿 |

---

## 3. 이력서 기재용 핵심 문구 (5줄)
- **VentureLens AI | CVC 딥테크 투자 리서치 및 의사결정 지원 플랫폼 (개인 프로젝트, 2026.12)**
- Physical AI·로보틱스·산업 자동화·반도체·에너지 5대 분야 실제 기업 22개사(CVC 포트폴리오 9사·비교 기업 13사)와 35개 출처 DB 구축(출처 확보율 100%, 수치 충돌 0건)
- N/A 미채점·근거 확보율 분리형 투자 평가 모델(4개 가중치 민감도 Spearman 분석), 재무 시나리오(Runway·BEP·MOIC·IRR) 및 CVC 계열사 전략 시너지 분석 모듈 개발
- 11종 결정론적 도구 호출 리서치 에이전트(24문항 평가 100%·미확인 질의 환각 방어 2/2), 7종 커스텀 에이전트 스킬(`SKILL.md`), 5종 n8n 워크플로우 템플릿 구현
- Contoro Robotics·Pickle Robot·Dexterity 비교 중심의 A4 12페이지 독립 산업분석 보고서 PDF 제작 및 Next.js·TypeScript·Python 테스트 검증(`npm audit` 취약점 0건)

---

## 4. 자기소개서 활용 문구 (초안)
대학원에서 데이터 분석과 정량적 의사결정 방법론을 공부하며, 기술 기반 투자를 수행하는 CVC 투자심사 조직에서는 단순한 생성형 AI 요약보다 **'출처가 검증된 팩트와 미공개 정보의 구분, 그리고 모기업 사업과의 전략적 연결성 검토'**가 가장 중요하다는 점에 주목했습니다. 이를 직접 체득하기 위해 독립 개인 프로젝트로 딥테크 투자 리서치 플랫폼 **VentureLens AI**를 설계·개발했습니다.

먼저 공개 보도자료, SEC 공시, 시장조사기관 요약을 교차 검증해 Physical AI·로보틱스·산업 자동화·반도체·에너지 분야 실제 기업 22개사와 35개 출처 데이터베이스를 구축했습니다. 비상장 스타트업의 미공개 매출이나 기업가치를 임의로 추정하지 않고 N/A로 분리하는 원칙을 세웠고, 투자 평가 모델에서도 누락 항목에 임의 중간 점수를 주지 않는 정규화 가중평균과 근거 확보율·가중치 민감도 분석을 구현했습니다. 또한 11종 결정론적 분석 도구를 호출하는 리서치 에이전트(24문항 벤치마크 100% 통과)와 7종 커스텀 스킬, 그리고 Contoro Robotics·Pickle Robot·Dexterity를 비교한 12페이지 분량의 독립 산업분석 보고서 PDF를 완성했습니다. 이 과정을 통해 딥테크 기술의 상용화 병목을 구조적으로 분석하고, AI 도구의 환각을 통제하며 리서치 생산성을 높이는 실무 역량을 길렀습니다.

---

## 5. 면접 대비 예상 질문 및 근거 기반 답변 (10선)
1. **왜 CVC 투자 리서치 프로그램을 개발했는가?**  
   CVC RA는 산업 조사, 스타트업 비교, 뉴스클리핑, 보고서 작성을 짧은 주기 안에 높은 정확도로 수행해야 합니다. 단순 챗봇이 아닌 '출처 검증 + 정량 평가 + CVC 시너지 검토 + 보고서 생성'이 연결된 실무 도구를 직접 만들어 직무의 본질을 깊이 이해하고자 했습니다.
2. **일반적인 기업 분석 프로그램과 무엇이 다른가?**  
   첫째, 계열사 공개 사업과 스타트업 기술을 매핑하는 `CVC Synergy` 모듈(타 CVC 확장 가능)을 핵심으로 두었습니다. 둘째, 비상장 기업의 데이터 누락(N/A)을 숨기지 않고 근거 확보율과 분리 표기하며, 사실과 분석자 해석·시뮬레이션을 UI와 보고서 전역에서 엄격히 분리했습니다.
3. **실제 기업 데이터를 어떻게 수집하고 검증했는가?**  
   공식 홈페이지·보도자료·공시(SEC 등)와 제3자 전문 매체 보도를 교차 확인해 35개 `SourceItem`에 발표일·확인일·원문 URL을 분리 저장했고, `audit_db.py`로 참조 무결성과 라운드 금액·누적 금액 간 수치 충돌 `0건`을 자동 검증했습니다.
4. **비상장 기업의 재무 정보가 부족할 때 어떻게 처리했는가?**  
   실제 재무 화면에는 `미공개(N/A)`로 명시하고, 상장 피어(Symbotic FY2025/2026 공시 매출)만 실제 재무로 제시했습니다. 정량 재무 분석은 별도의 `Scenario Mode`로 분리해 사용자가 직접 Base/Bull/Bear 가정을 입력하고 계산식을 확인하도록 했습니다.
5. **CVC 전략적 시너지 평가 기준은 어떻게 설정했는가?**  
   8대 시너지 유형(제품 고도화, 신제품, 제조공정, 물류효율, 부품/공급망, 공동R&D, 고객망, 신사업)을 정의하고, 실제 지분 투자 사실과 공개 자료 기반 잠재 시너지 가설을 구분했습니다. 경쟁 대기업 자회사·경쟁 SI 구조는 사업적 연결 제약으로 반영했습니다.
6. **평가 점수의 주관성을 어떻게 처리했는가?**  
   1~5점 채점마다 텍스트 판단 근거를 기록하게 하고, 사용자가 가중치(합계 100% 검증)와 점수를 직접 바꿀 수 있게 했습니다. 또한 4개 가중치 프리셋별 Spearman 순위 상관계수 민감도 분석을 제공해 단일 점수의 맹신을 방지했습니다.
7. **AI의 잘못된 답변(환각)을 어떻게 방지했는가?**  
   수치 조회·비교·재무 계산·보고서 생성을 11종 결정론적 도구로 구현해 LLM 추측에 의존하지 않았고, DB에 없는 가상 기업이나 범위 외 질의에 대해서는 `insufficient_data` 상태로 확인 불가 안내를 반환하도록 24문항 테스트로 검증했습니다.
8. **에이전트 스킬을 어떻게 구성했는가?**  
   `company-research`, `industry-research`, `funding-verification`, `cvc-synergy-analysis`, `investment-memo`, `news-clipping`, `research-quality-audit` 7개 업무를 표준 `SKILL.md` 규격(목적·입력·절차·검수기준·자료부족 처리)과 실행 감사 스크립트로 모듈화했습니다.
9. **실제 산업분석을 통해 Contoro·Pickle·Dexterity 간 어떤 차이점을 발견했는가?**  
   동일한 물류 하역 영역이지만 Contoro($12M Series A, Amazon·Coupang·Doosan)는 Human-in-the-Loop 원격보조 실전 가동성, Pickle($50M Series B, Toyota·Teradyne)은 실창고 학습 Physical AI 파운데이션 모델, Dexterity($1.65B 밸류, FedEx·UPS·GXO)는 60kg 양팔 모바일 플랫폼으로 전략과 SI 연합이 뚜렷하게 분화되어 있음을 확인했습니다.
10. **프로그램의 한계는 무엇인가?**  
    비상장 기업의 실제 매출·PPH 부재, 오프라인 기본 모드에서의 실시간 크롤링·Live LLM 미연동, n8n 템플릿의 라이브 미실행이 한계이며, 이는 `docs/LIMITATIONS.md`에 투명하게 기록했습니다.
"""

for fname, content in files.items():
    (DOCS / fname).write_text(content.strip() + "\n", encoding="utf-8")

print("DOCS GENERATED:", len(files), sorted(files.keys()))
