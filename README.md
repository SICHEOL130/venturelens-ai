# VentureLens AI

**기업형 벤처캐피털(CVC)을 위한 딥테크 투자 리서치 및 의사결정 지원 플랫폼**  
*Deep Tech Investment Intelligence Platform*

[![Next.js](https://img.shields.io/badge/Next.js-15.5.31-0F172A?style=flat-square&logo=nextdotjs&logoColor=white)](./package.json)
[![React](https://img.shields.io/badge/React-19.2.9-0F172A?style=flat-square&logo=react&logoColor=61DAFB)](./package.json)
[![Node.js](https://img.shields.io/badge/Node.js-24.x%20LTS-0D7490?style=flat-square&logo=nodedotjs&logoColor=white)](./.nvmrc)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-0F172A?style=flat-square&logo=typescript&logoColor=white)](./tsconfig.json)
[![Vitest](https://img.shields.io/badge/Vitest-7%2F7%20%26%20Agent%2024%2F24-0F766E?style=flat-square)](./docs/TESTING_AND_VALIDATION.md)
[![Security](https://img.shields.io/badge/npm%20audit-0%20Vulnerabilities-0F766E?style=flat-square)](./docs/SECURITY_REVIEW.md)

> **프로젝트 성격 및 독립성 고지 (Project Scope Notice)**  
> 본 프로젝트는 기업형 벤처캐피털(CVC) 투자심사본부 Research Assistant(RA) 직무의 실제 리서치·분석 업무 흐름을 참고해 제작한 **독립적인 개인 연구 및 개발 프로젝트**입니다. 두산인베스트먼트의 공식 프로그램이나 내부 평가 기준이 아니며, 확정적 투자 추천 또는 투자 수익률을 보장하지 않습니다. 확인되지 않은 비상장 기업의 매출·기업가치·성능 지표는 임의로 추정하거나 생성하지 않고 `N/A(미공개)`로 명시합니다.

<p align="center">
  <img src="./screenshots/01_overview.png" alt="VentureLens AI 투자 리서치 대시보드 실제 실행 화면" width="100%" />
</p>

### 한눈에 보는 핵심 구축 및 검증 성과 (Verified Highlights)

| 영역 (Domain) | 실제 구축 및 검증 결과 (Verified Result) | 근거 파일 |
|---|---|---|
| **실제 딥테크 기업 DB** | 5대 분야 **22개 실제 기업** (두산인베스트먼트 공개 포트폴리오 **9사** + 글로벌·국내 비교 기업 **13사**, 심층 분석 **5사**) · **21개** 중복 제거 라운드 · **35개** 분리 관리 출처 (개별 원문·공시 URL **33건**) | [`data/companies.json`](./data/companies.json) · [`DATA_CORRECTIONS.md`](./DATA_CORRECTIONS.md) |
| **데이터 품질 감사 (연구 A)** | 출처 ID 등록률 **`100.0%`** / 개별 원문 URL 비율 **`94.3%`** / 교차검증 출처 보유 기업 비율 **`90.9%`** *(전체 개별 사실 검증 정확도와 구분)* / 핵심 10항목 완성도 **`82.7%`** / 중복·충돌 **`0건`** | [`research-validation.json`](./data/research-validation.json) |
| **투자 평가 & 민감도 (연구 B)** | 6개 항목 가중치 합계 `100%` 검증 + N/A 미채점 정규화 + 근거 확보율 분리 표기(평균 `84.1%`) + 4개 프리셋 **Spearman 순위 상관** 민감도 분석 | [`EVALUATION_METHODOLOGY.md`](./docs/EVALUATION_METHODOLOGY.md) |
| **재무 계산 정확성 (연구 C)** | Symbotic(NASDAQ: SYM) SEC 10-K 공시 피어 분리 + Scenario Mode(Base/Bull/Bear) 해석적 정답 테스트 **`6/6 (100%)`** | [`financials.ts`](./src/lib/financials.ts) |
| **AI 리서치 에이전트 (연구 D)** | **규칙 기반 11종 결정론적 도구 에이전트** 24문항 실측 **`24/24 (100%)`**, 도구 선택 **`100%`**, 미등록 가상기업 환각 방어 **`2/2`** *(외부 유료 LLM 라이브 비교 미실행)* | [`agent-benchmark-results.json`](./data/agent-benchmark-results.json) |
| **독립 산업분석 보고서 PDF** | **A4 12페이지 · 18개 섹션** — 한글 TrueType 폰트 임베딩(검색·복사·추출 가능) + 클릭 가능 `/URI` 원문 하이퍼링크 **209개** (고유 URL 34개) | [`VentureLens_Physical_AI_Industry_Research.pdf`](./reports/VentureLens_Physical_AI_Industry_Research.pdf) |
| **테스트·빌드·보안 감사** | Vitest `7/7`, `tsc --noEmit` 0 오류, `npm run build` 통과, **`npm audit` 취약점 `0건`**, API 키·개인정보·커밋 이력 노출 `0건` | [`TESTING_AND_VALIDATION.md`](./docs/TESTING_AND_VALIDATION.md) · [`SECURITY_REVIEW.md`](./docs/SECURITY_REVIEW.md) |

---

## 1. 프로젝트 개발 배경 및 CVC 투자 리서치 업무 연관성

기업형 벤처캐피털(CVC) 투자심사본부 Research Assistant(RA)는 **① 국내외 산업·기술 동향 조사**, **② 유망 딥테크 스타트업 발굴(Deal Sourcing)**, **③ 기업 심층 분석 및 경쟁사 비교**, **④ 모기업·계열사 전략적 시너지 검토**, **⑤ 투자 검토서(Investment Memo) 및 산업분석 보고서 작성**, **⑥ 투자·산업 뉴스클리핑**을 반복 수행합니다.

**VentureLens AI**는 단순한 생성형 AI 요약 도구가 아니라, **실제 공개 자료 기반의 출처 연결형 데이터베이스 + N/A를 숨기지 않는 정량 평가·재무 엔진 + CVC 시너지 프레임워크 + 11종 결정론적 도구 에이전트 + 7종 커스텀 스킬 + 5종 n8n 자동화 템플릿**을 하나의 플랫폼으로 통합해 투자 리서치의 재현성과 검증 가능성을 높이기 위해 설계했습니다. *(사전 조사 상세: [`docs/COMPANY_AND_ROLE_RESEARCH.md`](./docs/COMPANY_AND_ROLE_RESEARCH.md))*

---

## 2. 기업 데이터베이스 구축 및 출처 관리 방법 (Source Governance)

### 2-1. 5대 핵심 딥테크 분야 (총 22개 실제 기업 · 21건 라운드)
- **산업 자동화 (6사):** Contoro Robotics *(포트폴리오)*, Pickle Robot, Dexterity, Boston Dynamics (Stretch), Symbotic *(NASDAQ 상장 피어)*, MakinaRocks *(KOSDAQ 상장)*
- **AI 및 Physical AI (5사):** ROAI *(포트폴리오)*, Superb AI *(포트폴리오)*, AMI Labs *(포트폴리오)*, Physical Intelligence (π), Skild AI
- **로보틱스 (5사):** Mandro *(포트폴리오)*, Hurotics *(포트폴리오)*, Figure AI, Agility Robotics, Rainbow Robotics *(KOSDAQ 상장)*
- **반도체 (3사):** FemtoMetrix *(포트폴리오)*, Flexcompute *(포트폴리오)*, Rebellions
- **에너지 (3사):** Kyoto Fusioneering *(포트폴리오)*, Commonwealth Fusion Systems, Form Energy

### 2-2. 분리형 출처 관리 및 검증 지표 구분 원칙
기업 본문(`companies.json/csv`)·투자 라운드(`funding-rounds.json/csv`)·출처 원장(`sources.json/csv`)을 분리 저장하며, 모든 출처는 `Source ID`, `원문 제목`, `발표 기관/매체`, `원문 URL`, `발표일`, `최종 확인일(2026-12-16)`, `뒷받침 사실`, `출처 유형(공식 발표 vs 공시 vs 제3자 언론 vs 시장조사)`, `검증 상태` 9개 필드로 관리합니다.

| 품질 지표 (Study A 실측) | 수치 | 정확한 해석 및 주의사항 |
|---|---|---|
| **출처 ID 등록률 (Source Registration Rate)** | **`100.0%`** (22/22사) | 모든 기업 레코드에 1건 이상의 `Source ID`가 연결된 비율이며, **실제 모든 사실의 검증 정확도를 의미하지 않음** |
| **개별 원문·공시 URL 비율 (Direct Original URL Rate)** | **`94.3%`** (33/35건) | 홈페이지 루트(`SRC-001`)·아카이브(`SRC-013`) 2건을 제외하고 개별 기사·공식 보도자료·SEC 10-K 공시 URL이 직접 연결된 비율 |
| **교차검증 상태 등록 출처 비율 (Cross-Checked Sources)** | **`88.6%`** (31/35건) | 2개 이상 독립 매체 또는 공식 발표·공시로 교차 확인된 상태(`verified_cross_checked`) 출처 비율 |
| **교차검증 출처 보유 기업 비율** | **`90.9%`** (20/22사) | 교차검증 상태 출처를 1건 이상 보유한 기업 비율(**기업 내 모든 개별 항목의 사실 정확도 아님**) |
| **핵심 10항목 데이터 완성도** | **`82.7%`** | 비상장 기업 특성상 미공개된 매출·밸류에이션·세부 PPH를 임의 추정하지 않고 `N/A(미공개)`로 유지한 결과 |
| **중복 기업·중복 라운드·수치 충돌** | **`0건`** | 동일 라운드 복수 보도 병합, 단일 라운드 금액·누적 투자금·기업가치 분리 저장, 원통화 우선 표기 |

---

## 3. 핵심 분석 사례 및 방법론

### 3-1. 기업 심층 분석 및 경쟁사 비교 사례 (Physical AI 물류 하역 로봇 3사)
공개 자료에서 확인된 사실(Verified Facts)과 분석자 해석을 분리하며, 동일 기준으로 공개되지 않은 성능·재무 지표는 `N/A(미공개 · 비교 불가)`로 표시합니다.

| 비교 항목 | **Contoro Robotics** *(두산인베스트먼트 포트폴리오)* | **Pickle Robot** *(글로벌 비교 피어)* | **Dexterity** *(글로벌 선도 피어)* |
|---|---|---|---|
| **설립 / 본사** | 2022년 / Austin, TX, USA | 2018년 / Cambridge, MA, USA | 2017년 / Redwood City, CA, USA |
| **핵심 제품·기술** | AI 트레일러·컨테이너 하역 로봇 + **Human-in-the-Loop 원격 예외복구** | Physical AI 파운데이션 모델 기반 자율 트럭 하역 로봇 (`Pickle Unload`) | 양팔 모바일 매니퓰레이터 `Mech` / 트럭 적재 로봇 `DexR` + **촉각 제어** |
| **최근 공개 라운드** | Series A **`$12M`** (`2025-03-25`, 누적 **`$22M`**) | Series B **`$50M`** (`2024-11-20`, 누적 미공개) | Growth **`$95M`** (`2025-03-11`, 누적 **`$300M`**) |
| **공개 기업가치** | `N/A (미공개)` | `N/A (미공개)` | **`$1.65B`** (`2025-03-11` 기준) |
| **주요 투자사·파트너** | Doosan Investment, Coupang, Amazon IIF, IMM 등 | Toyota Ventures, Teradyne Robotics Ventures 등 | Lightspeed, Sumitomo Corp.(JV), Kleiner Perkins 등 |
| **공개 스펙·상용화** | 초기 상용 배치 확대 중 (PPH·대수 미공개) | 상용 배치 확대 중 (검증 PPH·대수 미공개) | FedEx·UPS·GXO 상용 배치 / `Mech` 최대 하중 **60kg(132 lbs)** |
| **공개 매출 (재무)** | `N/A (비상장 미공개)` | `N/A (비상장 미공개)` | `N/A (비상장 미공개)` |
| **출처 ID** | `SRC-001`, `SRC-003`, `SRC-004` | `SRC-005`, `SRC-006` | `SRC-007`, `SRC-008` |

### 3-2. CVC 전략적 사업 시너지 분석 방법론 (`src/lib/cvc-synergy.ts`)
- **검토 대상 계열사 및 확장성:** 두산그룹 공개 사업 5개 계열사(**두산로보틱스 · 두산밥캣 · 두산에너빌리티 · 두산테스나 · ㈜두산 전자BG**)를 기본 프로파일로 내장하되, 사용자가 임의의 다른 CVC 그룹·계열사를 직접 등록해 동일 분석을 실행할 수 있는 **확장형 구조**로 구현했습니다.
- **8대 시너지 유형:** 기존 제품 기술 고도화 · 신규 제품/서비스 개발 · 제조공정 개선 · 물류/운영 효율화 · 부품/공급망 연계 · 공동 기술 개발 · 고객/유통망 연계 · 신규 사업 진출.
- **사실과 가설의 엄격 분리:** 공개된 지분 투자·파트너십 사실(Verified Relationship)과 공개 사업 구조에서 추론한 잠재 시너지 가설(Potential Synergy Hypothesis), 도입 전제조건, 기술·사업 리스크, VDR 추가 검증 질문을 분리해 출력합니다.

### 3-3. 투자 검토 평가 모델 및 재무 분석 (`src/lib/evaluation.ts`, `src/lib/financials.ts`)
- **6개 정량 평가 프레임워크:** 기술 경쟁력(`25%`) · 시장 성장성(`20%`) · 사업화/수익모델(`20%`) · CVC 전략적 시너지(`20%`) · 재무 건전성(`10%`) · 팀/실행 역량(`5%`)으로 가중치 합계 `100%`를 강제 검증합니다.
- **N/A 미채점 정규화 & 민감도 분석 (Study B):** 미공개 재무(22개사 중 21개 비상장/재무 N/A)에 임의의 중간 점수(예: 3점)를 채우지 않고, **관측된 항목 가중치 합으로 정규화**한 점수와 **근거 확보율(% · 평균 84.1%)**을 병기합니다. 4개 가중치 프리셋 간 Spearman 순위 상관(`Default` 대비 `CVC Synergy Focus 40%`: $\rho=0.6894, p=0.00039$ / `Deep Tech 40%`: $\rho=0.5641, p=0.00625$ / `Commercial & Financial 50%`: $\rho=0.5280, p=0.01155$)으로 전략 관점에 따른 Top-5 순위 변화를 검증했습니다.
- **실제 상장 피어 vs 가상 시나리오 분리 (Study C):** 실제 SEC 10-K 공시 피어(**Symbotic FY2025 매출 `$2.25B` → FY2026 `$2.80B`, YoY `+24.5%`**)와 사용자 입력 기반 가상 재무 시뮬레이션(`Scenario Mode`: Base MOIC `5.85x` / IRR `42.37%`, Bull `14.08x` / `69.72%`, Bear `1.14x`, 분모 0·흑자 무소진 예외 처리)을 엄격히 분리해 실제 실적과 혼동되지 않도록 설계했습니다.

### 3-4. AI 리서치 에이전트: 규칙 기반 결정론적 엔진 vs 외부 LLM 연동 구분
| 구분 | **규칙 기반 결정론적 에이전트 (기본 실행 · 검증 완료)** | **외부 LLM API 연동 모드 (선택적 확장 · 미실행)** |
|---|---|---|
| **활성화 설정** | `ENABLE_LIVE_LLM=false` (기본값, 무료 · API 키 불필요) | `ENABLE_LIVE_LLM=true` + 서버 환경변수(`OPENAI`/`ANTHROPIC`/`GEMINI_API_KEY`) |
| **동작 방식** | `/api/agent`가 질의 의도를 분류해 **11종 결정론적 분석 도구**를 직접 실행하고, DB 원장·출처 ID·계산 근거·누락 한계를 구조화 반환 | 11종 결정론적 도구가 산출한 사실·수치 페이로드를 LLM에 전달해 추가 서술 요약 생성 (수치 재계산 금지 원칙) |
| **실제 검증 상태** | **24문항 벤치마크 `24/24 (100%)` 통과**, 도구 선택 `100%`, 출처 첨부 `100%`, 미등록 가상기업 환각 방어 `2/2`, 평균 지연 `3.41ms` | 유료 API 미사용 원칙에 따라 **실제 외부 LLM 라이브 호출·비교 실험 미실행 (`NOT_EXECUTED`)** |

---

## 4. 시스템 아키텍처 (System Architecture)

```mermaid
flowchart TD
    subgraph RESEARCH["오프라인 공개 리서치 및 검증 연구 (Python 3.12)"]
        DB["scripts/build_verified_database.py<br/>22개 실제 기업 · 21 라운드 · 35 출처 (JSON/CSV)"]
        VAL["research/run_validation_studies.py<br/>연구 A(품질·원문 검증) · B(민감도) · C(재무 정확성)"]
        PDF["scripts/generate_industry_report_pdf.py<br/>A4 12페이지 검색·클릭 가능 산업분석 PDF (209 /URI)"]
        DB --> VAL & PDF
    end

    subgraph WEB["VentureLens AI 웹 플랫폼 (Next.js 15.5.31 · React 19 · TypeScript · Node.js 24 LTS)"]
        CTX["VentureLensContext (실시간 상태 · 수정 Audit Log)"]
        M1["01~05 리서치 & 비교<br/>Overview · Deal Sourcing(SheetJS 0.20.3) · Company · Industry · Competitor"]
        M2["06~08 CVC 평가 & 재무<br/>CVC Synergy(확장형) · Evaluation(N/A 분리) · Financial Scenario Mode"]
        M3["09~13 AI 에이전트 & 산출물<br/>News · 11-Tool Agent(/api/agent) · 14-Section Memo · 7 Reports · Data Sources"]
        CTX --> M1 & M2 & M3
    end

    subgraph AUTOMATION["재사용 커스텀 스킬 & 자동화 워크플로우"]
        SK["skills/ — 7종 표준 SKILL.md + audit_db.py"]
        N8N["automations/n8n/ — 5종 Import용 JSON 템플릿"]
    end

    DB --> CTX
    SK -. "품질 감사 연동" .-> DB
    N8N -. "POST /api/agent 템플릿" .-> M3
```

---

## 5. 전체 13개 메뉴 실제 실행 화면 (Live Screenshots)

> 아래 13개 이미지는 모두 AI 생성 목업이 아닌, **실제 프로덕션 빌드(`1440×900`)를 브라우저에서 실행해 촬영한 실제 화면**입니다.

### 01. Overview & 02. Deal Sourcing — 투자 리서치 대시보드 및 스타트업 발굴
| 01. Overview (실데이터 통합 대시보드) | 02. Deal Sourcing (검색 · 필터 · CSV/Excel 업로드) |
|---|---|
| ![Overview](./screenshots/01_overview.png) | ![Deal Sourcing](./screenshots/02_deal_sourcing.png) |

- **Overview:** 22개 기업, 9개 포트폴리오, 출처 ID 등록률(`100%`)과 분리된 교차검증 출처 보유 기업 비율(`90.9%`)·개별 원문 URL 비율(`94.3%`), 핵심 완성도(`82.7%`), 산업·국가·단계 분포 차트 및 최근 투자 소식을 실데이터로 실시간 집계합니다.
- **Deal Sourcing:** 키워드·산업·국가·구분 필터, 관심기업/분석후보 등록, 신규 기업 등록, SheetJS `0.20.3` 기반 CSV·Excel 업로드(중복 기업 자동 제외 및 잘못된 설립연도·숫자 입력 차단)를 지원합니다.

### 03. Company Analysis & 04. Industry Map — 기업 심층 분석 및 산업 밸류체인
| 03. Company Analysis (문서형 심층 리서치) | 04. Industry Map (밸류체인 · 시장규모 · TAM 시뮬레이터) |
|---|---|
| ![Company Analysis](./screenshots/03_company_analysis.png) | ![Industry Map](./screenshots/04_industry_map.png) |

- **Company Analysis:** 심층 분석 5사(Contoro, Pickle, Dexterity, Mandro, Hurotics) 포함 전 기업에 대해 **확인된 공개 사실(Verified Facts)**과 **분석자 해석(Analyst Interpretation)**을 구분하고 출처 원문을 연결합니다.
- **Industry Map:** 5개 분야 밸류체인 클릭 연동, Interact Analysis·IFR 공개 시장 규모(기관·기준연도·시장 정의 분리 표기) 및 사용자 입력 기반 TAM/SAM/SOM 시뮬레이터를 제공합니다.

### 05. Competitor Analysis & 06. CVC Synergy — 경쟁사 비교 및 전략적 사업 시너지
| 05. Competitor Analysis (Contoro · Pickle · Dexterity) | 06. CVC Synergy (두산 5개 계열사 + 커스텀 CVC 확장) |
|---|---|
| ![Competitor Analysis](./screenshots/05_competitor_analysis.png) | ![CVC Synergy](./screenshots/06_cvc_synergy.png) |

- **Competitor Analysis:** 2~4개 기업을 12개 동일 기준으로 비교하며 미공개 지표는 `미공개(비교 불가)`로 명시합니다.
- **CVC Synergy:** 공개 지분 투자 사실과 잠재 시너지 가설을 구분하고 8대 시너지 유형·도입 전제조건·리스크·실사 질문을 도출하며 타 CVC 계열사 추가를 지원합니다.

### 07. Investment Evaluation & 08. Financial Analysis — 투자 평가 모델 및 재무 시나리오
| 07. Investment Evaluation (N/A 분리 · 가중치 민감도) | 08. Financial Analysis (상장 피어 vs Scenario Mode) |
|---|---|
| ![Investment Evaluation](./screenshots/07_investment_evaluation.png) | ![Financial Analysis](./screenshots/08_financial_analysis.png) |

- **Investment Evaluation:** 6개 항목 가중치 합계 `100%` 검증, N/A 미채점 정규화, 근거 확보율(%) 및 4개 프리셋 Spearman 순위 민감도를 제공합니다.
- **Financial Analysis:** SEC 10-K 상장 피어(Symbotic)와 가상 시뮬레이션(`Scenario Mode`)을 분리하고 모든 계산식·예외(분모 0, 흑자 무소진)를 투명하게 노출합니다.

### 09. News Intelligence & 10. AI Research Agent — 뉴스클리핑 및 11종 도구 에이전트
| 09. News Intelligence (사건 단위 병합 뉴스클리핑) | 10. AI Research Agent (11종 결정론적 도구 호출) |
|---|---|
| ![News Intelligence](./screenshots/09_news_intelligence.png) | ![AI Research Agent](./screenshots/10_ai_research_agent.png) |

- **News Intelligence:** 10종 투자 카테고리로 분류된 15개 검증 사건(중복 보도 병합)과 투자 시사점을 관리하며 사용자 신규 클리핑을 지원합니다.
- **AI Research Agent:** `/api/agent`에서 11종 결정론적 도구를 호출해 실행 시간(`ms`), 확인 사실, 분석 해석, 누락 한계, 출처 ID를 제시하며 미등록 가상기업 질의에는 `데이터 부족 안내`로 환각을 차단합니다.

### 11. Investment Memo, 12. Reports & 13. Data Sources — 동적 보고서 및 출처 거버넌스
| 11. Investment Memo (14섹션 동적 검토서) | 12. Reports (7종 동적 보고서 · MD/HTML/PDF) | 13. Data Sources (출처 감사 · CSV/Excel 내보내기) |
|---|---|---|
| ![Investment Memo](./screenshots/11_investment_memo.png) | ![Reports](./screenshots/12_reports.png) | ![Data Sources](./screenshots/13_data_sources.png) |

- **Investment Memo & Reports:** 14섹션 투자 검토서와 7종 보고서를 현재 데이터베이스 변경사항을 실시간 반영해 생성하고 Markdown·HTML·PDF 인쇄로 출력합니다.
- **Data Sources:** 35개 출처의 개별 원문 URL 비율(`94.3%`)·교차검증 출처 비율(`88.6%`)을 출처 ID 등록률과 분리 표기하고, 수치 충돌 감사, 수정 이력(Audit Log), CSV/Excel 내보내기 및 초기 스냅샷 복원을 지원합니다.

---

## 6. 커스텀 에이전트 스킬 (7종) 및 n8n 자동화 워크플로우 (5종)

### 6-1. 커스텀 에이전트 스킬 7종 (`skills/<name>/SKILL.md`)
*(※ 프로젝트 저장소 내부에 표준 `SKILL.md` 규격으로 구축한 로컬 리서치 스킬이며, 전역 에이전트 런타임 정식 등록과는 구분됩니다.)*

| # | 스킬명 (`skills/` 경로) | 핵심 역할 및 검증 규칙 |
|---|---|---|
| 1 | [`company-research`](./skills/company-research/SKILL.md) | 기업 개요·핵심 기술·투자 이력·출처를 공개 자료 기반으로 구조화하고 누락 항목 식별 |
| 2 | [`industry-research`](./skills/industry-research/SKILL.md) | 5대 딥테크 산업 밸류체인, 시장 규모(조사기관·기준연도·시장 정의 분리), 성장 요인·리스크 구조화 |
| 3 | [`funding-verification`](./skills/funding-verification/SKILL.md) | 투자 라운드 금액·통화·발표일·투자사 교차 검증 및 중복 라운드·기업가치 혼동 방지 |
| 4 | [`cvc-synergy-analysis`](./skills/cvc-synergy-analysis/SKILL.md) | 스타트업 기술과 CVC 계열사 공개 사업 간 전략적 시너지 가설·도입 전제조건·실사 질문 도출 |
| 5 | [`investment-memo`](./skills/investment-memo/SKILL.md) | 검증된 기업·투자·평가·시너지·출처 데이터를 조합해 14섹션 표준 투자 검토서 초안 생성 |
| 6 | [`news-clipping`](./skills/news-clipping/SKILL.md) | 딥테크·벤처투자 뉴스를 10종 카테고리로 분류하고 동일 사건 중복 기사를 병합·요약 |
| 7 | [`research-quality-audit`](./skills/research-quality-audit/SKILL.md) | DB·보고서의 출처 존재, 최신성, 수치 충돌, 누락 항목 자동 감사 ([`audit_db.py`](./skills/research-quality-audit/scripts/audit_db.py) 실실행 PASS: 깨진 출처 `0`, 충돌 `0`) |

### 6-2. n8n 자동화 워크플로우 템플릿 5종 (`automations/n8n/*.json`)
*(※ n8n에 바로 Import 가능한 4노드 표준 JSON 템플릿으로 제공되며, 실제 외부 n8n 서버 인스턴스에서의 라이브 실행은 미수행 상태임을 각 JSON `meta.executionVerifiedInLiveN8n: false`로 명시했습니다.)*

| # | 워크플로우 파일 | 자동화 대상 파이프라인 |
|---|---|---|
| 1 | [`01_news_clipping_digest.json`](./automations/n8n/01_news_clipping_digest.json) | 기술·투자 뉴스클리핑 정기 수집 및 주간 다이제스트 초안 생성 |
| 2 | [`02_new_company_research.json`](./automations/n8n/02_new_company_research.json) | 신규 딥테크 스타트업 초기 리서치 및 DB 후보 구조화 |
| 3 | [`03_company_data_refresh.json`](./automations/n8n/03_company_data_refresh.json) | 기존 등록 기업 정보·신규 투자 라운드 정기 갱신 점검 |
| 4 | [`04_industry_report_builder.json`](./automations/n8n/04_industry_report_builder.json) | 산업분석 및 LP 공유용 정례 보고서 초안 자동 빌드 |
| 5 | [`05_source_verification_audit.json`](./automations/n8n/05_source_verification_audit.json) | 출처 URL 유효성·24개월 최신성·수치 충돌 자동 품질 감사 |

---

## 7. 독립 산업분석 보고서 PDF

- **파일:** [`reports/VentureLens_Physical_AI_Industry_Research.pdf`](./reports/VentureLens_Physical_AI_Industry_Research.pdf) (**A4 12페이지 · 18개 섹션 · `719,358 bytes`**)
- **PDF 기술 검증:** `MalgunGothic` TrueType 폰트 임베딩(`ToUnicode` CMap 4개)으로 한글 텍스트 검색·복사·추출 `100%` 지원, 클릭 가능 `/URI` 원문 하이퍼링크 **209개** (고유 검증 URL 34개)
- **보고서 제목:** *Physical AI 기반 물류 로봇 시장 및 스타트업 경쟁력 분석 (Physical AI in Warehouse Automation: Industry Landscape and Startup Analysis)*
- **핵심 구성:** 글로벌 물류 로보틱스 시장 전망(Interact Analysis 2026-08-20 발표 · IFR), 기존 하역 공정의 구조적 병목, Physical AI 기술 진화, 4단계 밸류체인, **Contoro Robotics · Pickle Robot · Dexterity** 심층 분석 및 동일 기준 비교, 공개 투자 이력 차트, 성장 요인·리스크, CVC 전략적 시너지 가설, 5대 영역 VDR 실사 체크리스트, 클릭 가능한 34개 검증 출처 원문 URL 목록.

---

## 8. 실제 연구 및 테스트 결과 요약

| 검증 항목 | 실행 명령 / 모듈 | 실측 결과 |
|---|---|---|
| **연구 A — 데이터 품질 감사** | `python research/run_validation_studies.py` | 출처 ID 등록 `100.0%`, 개별 원문 URL `94.3%`, 교차검증 출처 보유 기업 `90.9%`, 핵심 완성도 `82.7%`, 중복·충돌 `0건` |
| **연구 B — 평가 민감도 분석** | `python research/run_validation_studies.py` | 4개 가중치 프리셋 Spearman $\rho \in [0.5280, 1.0000]$ ($p < 0.012$), 평균 근거 확보율 `84.1%` |
| **연구 C — 재무 계산 정확성** | `python research/run_validation_studies.py` | 해석적 정답 대조 **`6/6 (100%)`** (Base/Bull/Bear MOIC·IRR, 분모 0·흑자 무소진 예외 포함) |
| **연구 D — 규칙 기반 에이전트 평가** | `npm test` (`tests/agent-benchmark.test.ts`) | 24문항 **`24/24 (100%)`**, 도구 선택 `100%`, 출처 첨부 `100%`, 환각 방어 `2/2`, 평균 지연 `3.41ms` |
| **코어 엔진 단위 테스트** | `npm test` (`tests/core-engines.test.ts`) | **`7/7 PASS`** (Vitest 2개 스위트 전체 통과) |
| **DB 품질 감사 스킬 실행** | `python skills/research-quality-audit/scripts/audit_db.py` | **PASS** (깨진 출처 `0건`, 수치 충돌 `0건`) |
| **정적 타입 검사 & 빌드** | `npx tsc --noEmit` & `npm run build` | 타입 오류 **`0건`**, 정적 5페이지 프로덕션 빌드 성공 |
| **보안·의존성·커밋 이력 검사** | `npm audit` & 전체 추적 파일·Git 이력 스캔 | 취약점 **`0건`**, API 키·토큰·개인정보·`.env` 노출 **`0건`** (익명 GitHub `noreply` 커밋) |

---

## 9. 설치 및 실행 방법 (무료 · 무가입 · API 키 불필요)

```bash
git clone https://github.com/SICHEOL130/venturelens-ai.git
cd venturelens-ai
npm ci
npm run dev
# 브라우저에서 http://localhost:3000 접속 (ENABLE_LIVE_LLM=false 기본 무료 모드)
```

### 테스트, 보안 감사, 연구 검증 및 PDF 재현
```bash
npm audit                                                # found 0 vulnerabilities 확인
npm test                                                 # Vitest 코어 6건 + 에이전트 24문항 벤치마크
npx tsc --noEmit                                         # TypeScript 엄격 타입 검사
npm run build                                            # Next.js 프로덕션 빌드
python research/run_validation_studies.py                # 연구 A·B·C 재실행
python skills/research-quality-audit/scripts/audit_db.py # DB 출처·충돌 감사
python scripts/generate_industry_report_pdf.py           # A4 12페이지 검색·클릭 가능 산업분석 PDF 재생성
```

---

## 10. 프로젝트의 한계 및 포함 문서

### 주요 한계 (Limitations)
1. **비상장 기업 공개 데이터 제약:** 22개 기업 중 21개 비상장/재무 미공개 기업의 매출·단가·표준 PPH·기업가치는 공개되지 않아 `N/A(미공개)`로 유지했으며, 실제 투자 의사결정 시 VDR(가상 데이터룸) 실사가 필수입니다.
2. **오프라인 무료 기본 모드 범위:** 기본 설정(`ENABLE_LIVE_LLM=false`)은 구축된 로컬 DB 기반 검색과 규칙 기반 11종 결정론적 도구 에이전트로 동작하며, 실시간 외부 웹 크롤링 및 유료 LLM API(OpenAI/Claude/Gemini) 라이브 비교 실험은 미수행 상태입니다.
3. **n8n 워크플로우 라이브 미실행:** 5종 JSON 워크플로우는 Import용 표준 템플릿이며 실제 외부 n8n 서버 인스턴스에서의 실시간 스케줄링 실행은 수행하지 않았습니다.
4. **개인 연구 프레임워크 성격:** 투자 평가 가중치·점수와 CVC 전략적 시너지 가설은 공개 자료 기반의 개인 연구 산출물이며 특정 CVC의 실제 내부 심사 기준이 아닙니다. *(상세: [`docs/LIMITATIONS.md`](./docs/LIMITATIONS.md))*

### 포함 문서 (전수 교정 기록 + 필수 문서 10종)
- [`DATA_CORRECTIONS.md`](./DATA_CORRECTIONS.md) — 22개 기업·21건 라운드·35건 출처 수정 전후 수치, 원문 URL, PDF 텍스트 추출 및 209개 하이퍼링크 검증 기록
- [`docs/COMPANY_AND_ROLE_RESEARCH.md`](./docs/COMPANY_AND_ROLE_RESEARCH.md) — 기업·직무 사전 조사
- [`docs/DATA_DICTIONARY.md`](./docs/DATA_DICTIONARY.md) — 데이터 사전 및 스키마
- [`docs/SOURCE_VERIFICATION.md`](./docs/SOURCE_VERIFICATION.md) — 출처 검증 기준
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — 시스템 아키텍처
- [`docs/RESEARCH_REPORT.md`](./docs/RESEARCH_REPORT.md) — 검증 연구 보고서 (연구 A~D)
- [`docs/EVALUATION_METHODOLOGY.md`](./docs/EVALUATION_METHODOLOGY.md) — 투자 평가 방법론
- [`docs/TESTING_AND_VALIDATION.md`](./docs/TESTING_AND_VALIDATION.md) — 테스트 및 검증 기록
- [`docs/LIMITATIONS.md`](./docs/LIMITATIONS.md) — 프로젝트의 한계
- [`docs/SECURITY_REVIEW.md`](./docs/SECURITY_REVIEW.md) — 보안 및 저작권 검사 보고서
- [`docs/APPLICATION_PACKAGE.md`](./docs/APPLICATION_PACKAGE.md) — 취업 지원용 소개·이력서·자소서·면접 대비 자료
