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
> 본 프로젝트는 기업형 벤처캐피털(CVC) 투자심사본부 Research Assistant(RA) 직무의 실제 리서치·분석 업무 흐름을 참고해 제작한 **독립적인 개인 연구 및 개발 프로젝트**입니다. 두산인베스트먼트의 공식 프로그램이나 내부 평가 기준이 아니며, 확정적 투자 추천 또는 수익률을 보장하지 않습니다. 확인되지 않은 비상장 기업의 매출·기업가치·성능 지표는 임의로 생성하지 않고 `N/A(미공개)`로 명시합니다.

<p align="center">
  <img src="./screenshots/01_overview.png" alt="VentureLens AI 투자 리서치 대시보드 실제 실행 화면" width="100%" />
</p>

### 한눈에 보는 핵심 구축 및 검증 성과 (Verified Highlights)

| 영역 (Domain) | 실제 구축 및 검증 결과 (Verified Result) | 근거 파일 |
|---|---|---|
| **실제 딥테크 기업 DB** | 5대 분야 **22개 실제 기업** (두산인베스트먼트 공개 포트폴리오 **9사** + 글로벌·국내 비교 기업 **13사**, 심층 분석 **5사**) · **21개** 중복 제거 라운드 · **35개** 출처 (개별 원문·공시 URL **33건**) | [`data/companies.json`](./data/companies.json) · [`DATA_CORRECTIONS.md`](./DATA_CORRECTIONS.md) |
| **데이터 품질 감사 (연구 A)** | 출처 ID 등록률 **`100.0%`** / 개별 원문 URL 비율 **`94.3%`** / 교차검증 출처 보유 기업 비율 **`90.9%`** *(모든 개별 사실 검증 정확도와 구분)* / 핵심 완성도 **`82.7%`** / 충돌 **`0건`** | [`research-validation.json`](./data/research-validation.json) |
| **투자 평가 & 민감도 (연구 B)** | 가중치 합계 `100%` 검증 + N/A 미채점 정규화 + 근거 확보율 분리 표기 + 4개 가중치 프리셋 **Spearman 순위 상관** 민감도 분석 | [`EVALUATION_METHODOLOGY.md`](./docs/EVALUATION_METHODOLOGY.md) |
| **재무 계산 정확성 (연구 C)** | Symbotic(NASDAQ: SYM) SEC 10-K 공시 피어 분리 + Scenario Mode(Base/Bull/Bear) 6개 해석적 정답 테스트 **`6/6 (100%)`** | [`financials.ts`](./src/lib/financials.ts) |
| **AI 리서치 에이전트 (연구 D)** | 11종 결정론적 도구 호출(Tool-Calling) 24문항 실측 평가 **`24/24 (100%)`**, 도구 선택 **`100%`**, 미등록 가상기업 환각 방어 **`2/2`** | [`agent-benchmark-results.json`](./data/agent-benchmark-results.json) |
| **독립 산업분석 보고서 PDF** | **A4 12페이지 · 18개 섹션** — 한글 폰트 임베딩(검색·복사·추출 가능) + 클릭 가능 `/URI` 원문 하이퍼링크 **190개** (고유 URL 34개) | [`VentureLens_Physical_AI_Industry_Research.pdf`](./reports/VentureLens_Physical_AI_Industry_Research.pdf) |
| **브라우저 전수 QA & 보안** | 전체 **13개 메뉴 PASS**, CSV 업로드·중복·오류 차단, PC/모바일 통과, 콘솔·네트워크 오류 `0건`, **`npm audit` 취약점 `0건`** | [`TESTING_AND_VALIDATION.md`](./docs/TESTING_AND_VALIDATION.md) |

---

## 1. 프로젝트 개발 배경 및 CVC 투자 리서치 업무 연관성

기업형 벤처캐피털(CVC)의 투자심사역과 Research Assistant(RA)는 **① 국내외 산업·기술 동향 조사**, **② 유망 스타트업 발굴(Deal Sourcing)**, **③ 기업 심층 분석 및 경쟁사 비교**, **④ 모기업·계열사 전략적 시너지 검토**, **⑤ 투자 검토서(Investment Memo) 및 LP 산업분석 보고서 작성**, **⑥ 투자·산업 뉴스클리핑**을 반복적으로 수행합니다.

**VentureLens AI**는 단순한 생성형 AI 요약 도구가 아니라, **실제 공개 자료 기반의 출처 연결형 데이터베이스 + N/A를 숨기지 않는 정량 평가·재무 엔진 + CVC 시너지 분석 + 11종 결정론적 도구 에이전트 + 7종 재사용 에이전트 스킬**을 통합해 리서치의 재현성과 신뢰성을 높이기 위해 설계되었습니다. *(사전 조사 상세: [`docs/COMPANY_AND_ROLE_RESEARCH.md`](./docs/COMPANY_AND_ROLE_RESEARCH.md))*

---

## 2. 실제 데이터 수집 방법 및 5대 연구 분야

- **수집 및 교차 검증 기준 (최종 확인일: 2026-12-16):** 기업 공식 홈페이지, 공식 보도자료(GlobeNewswire·Business Wire), 공시(SEC EDGAR), 대학 채용공고 및 제3자 전문 매체(TechCrunch, FreightWaves, The Robot Report, TheElec 등)와 시장조사기관(Interact Analysis, IFR) 공개 요약을 교차 확인했습니다.
- **데이터 무결성 원칙:** 단일 라운드 금액·누적 공개 투자금·기업가치를 분리 저장하고 원통화(`USD`/`KRW`/`JPY`)를 우선 표기합니다(비교용 참고 환율 `2026-12-16` 기준 명시). 저작권 보호를 위해 외부 기사 전문은 복제하지 않고 사실 요약과 원문 URL만 연결합니다.
- **5대 핵심 분야 (총 22개 실제 기업):**
  - **산업 자동화 (6사):** Contoro Robotics *(포트폴리오)*, Pickle Robot, Dexterity, Boston Dynamics (Stretch), Symbotic *(NASDAQ 상장 피어)*, MakinaRocks *(KOSDAQ 상장)*
  - **AI 및 Physical AI (5사):** ROAI *(포트폴리오)*, Superb AI *(포트폴리오)*, AMI Labs *(포트폴리오)*, Physical Intelligence (π), Skild AI
  - **로보틱스 (5사):** Mandro *(포트폴리오)*, Hurotics *(포트폴리오)*, Figure AI, Agility Robotics, Rainbow Robotics *(KOSDAQ 상장)*
  - **반도체 (3사):** FemtoMetrix *(포트폴리오)*, Flexcompute *(포트폴리오)*, Rebellions
  - **에너지 (3사):** Kyoto Fusioneering *(포트폴리오)*, Commonwealth Fusion Systems, Form Energy

---

## 3. 시스템 아키텍처 (System Architecture)

```mermaid
flowchart TD
    subgraph RESEARCH["오프라인 공개 리서치 및 검증 연구 (Python 3.12)"]
        DB["scripts/build_verified_database.py<br/>22개 실제 기업 · 21 라운드 · 35 출처 (JSON/CSV)"]
        VAL["research/run_validation_studies.py<br/>연구 A(품질·원문 검증) · B(민감도) · C(재무 정확성)"]
        PDF["scripts/generate_industry_report_pdf.py<br/>A4 12페이지 검색·클릭 가능 산업분석 PDF"]
        DB --> VAL & PDF
    end

    subgraph WEB["VentureLens AI 웹 플랫폼 (Next.js 15.5.31 · React 19 · TypeScript · Node.js 24 LTS)"]
        CTX["VentureLensContext (실시간 상태 · 수정 Audit Log)"]
        M1["01~05 리서치 & 비교<br/>Overview · Deal Sourcing(SheetJS 0.20.3) · Company · Industry · Competitor"]
        M2["06~08 CVC 평가 & 재무<br/>CVC Synergy(확장형) · Evaluation(N/A 분리) · Financial Scenario Mode"]
        M3["09~13 AI 에이전트 & 산출물<br/>News · 11-Tool Agent(/api/agent) · 14-Section Memo · 7 Reports · Data Sources"]
        CTX --> M1 & M2 & M3
    end

    subgraph AUTOMATION["재사용 스킬 & 워크플로우"]
        SK["skills/ — 7종 표준 SKILL.md + audit_db.py"]
        N8N["automations/n8n/ — 5종 Import용 JSON 템플릿"]
    end

    DB --> CTX
    SK -. "품질 감사 연동" .-> DB
    N8N -. "POST /api/agent 템플릿" .-> M3
```

---

## 4. 전체 13개 메뉴 실제 실행 화면 및 기능 소개 (Live Screenshots)

> 아래 이미지는 모두 AI 생성 목업이 아닌, **실제 프로덕션 빌드(`http://localhost:3200`, `1440×900`)를 브라우저에서 실행해 촬영한 실제 화면**입니다.

### 01. Overview & 02. Deal Sourcing — 투자 리서치 대시보드 및 스타트업 발굴
| 01. Overview (실데이터 통합 대시보드) | 02. Deal Sourcing (검색 · 필터 · CSV/Excel 업로드) |
|---|---|
| ![Overview](./screenshots/01_overview.png) | ![Deal Sourcing](./screenshots/02_deal_sourcing.png) |

- **Overview:** 22개 기업, 9개 포트폴리오, 출처 ID 등록률(`100%`)과 분리된 교차검증 출처 보유 기업 비율(`90.9%`, 모든 개별 사실 검증 정확도와 구분)·개별 원문 URL 비율(`94.3%`), 핵심 완성도(`82.7%`), 산업·국가·단계 분포 차트 및 최근 투자 소식을 실데이터로 자동 집계합니다.
- **Deal Sourcing:** 키워드·산업·국가·구분 필터, 관심기업/분석후보 등록, 신규 기업 등록, SheetJS `0.20.3` 기반 CSV·Excel 업로드(중복 기업 자동 제외 및 잘못된 설립연도/숫자 오류 차단)를 지원합니다.

### 03. Company Analysis & 04. Industry Map — 기업 심층 분석 및 산업 밸류체인
| 03. Company Analysis (문서형 심층 리서치) | 04. Industry Map (밸류체인 · 시장규모 · TAM 시뮬레이터) |
|---|---|
| ![Company Analysis](./screenshots/03_company_analysis.png) | ![Industry Map](./screenshots/04_industry_map.png) |

- **Company Analysis:** 5개 심층 분석 기업(Contoro, Pickle, Dexterity, Mandro, Hurotics) 포함 전 기업에 대해 **확인된 공개 사실(Verified Facts)**과 **분석자 해석(Analyst Interpretation)**을 분리하고 출처 원문을 연결합니다.
- **Industry Map:** 5개 분야 밸류체인에서 기업 클릭 시 심층 분석으로 연동되며, Interact Analysis·IFR 공개 시장 규모(기관·연도·정의 분리)와 사용자 입력 기반 TAM/SAM/SOM 시뮬레이터를 제공합니다.

### 05. Competitor Analysis & 06. CVC Synergy — 경쟁사 비교 및 전략적 사업 시너지
| 05. Competitor Analysis (Contoro · Pickle · Dexterity) | 06. CVC Synergy (두산 5개 계열사 + 커스텀 CVC 확장) |
|---|---|
| ![Competitor Analysis](./screenshots/05_competitor_analysis.png) | ![CVC Synergy](./screenshots/06_cvc_synergy.png) |

- **Competitor Analysis:** 2~4개 기업을 12개 동일 기준으로 비교하며, 비교 불가 지표(미공개 PPH·매출)는 `미공개(비교 불가)`로 명시합니다.
- **CVC Synergy:** 공개된 실제 지분 투자 사실과 잠재 시너지 가설을 엄격히 구분하고 8대 시너지 유형·도입 전제조건·리스크·실사 질문을 도출합니다. 사용자가 다른 CVC 그룹과 계열사 정보를 직접 추가할 수 있습니다.

### 07. Investment Evaluation & 08. Financial Analysis — 투자 평가 모델 및 재무 시나리오
| 07. Investment Evaluation (N/A 분리 · 가중치 민감도) | 08. Financial Analysis (상장 피어 vs Scenario Mode) |
|---|---|
| ![Investment Evaluation](./screenshots/07_investment_evaluation.png) | ![Financial Analysis](./screenshots/08_financial_analysis.png) |

- **Investment Evaluation:** 6개 항목 가중치 합계 `100%`를 검증하고, 미공개 재무(N/A)에 임의 점수를 부여하지 않은 정규화 가중평균과 근거 확보율(%) 및 4개 시나리오 민감도 순위를 산출합니다.
- **Financial Analysis:** 실제 SEC 공시 상장 피어(Symbotic FY2025 `$2.25B` → FY2026 `$2.80B`)와 가상 시뮬레이션(`Scenario Mode`: Base MOIC `5.85x` / Bull `14.08x` / Bear `1.14x`)을 분리하고 모든 계산식과 분모 0·흑자 무소진 예외를 처리합니다.

### 09. News Intelligence & 10. AI Research Agent — 뉴스클리핑 및 11종 도구 에이전트
| 09. News Intelligence (사건 단위 병합 뉴스클리핑) | 10. AI Research Agent (11종 결정론적 도구 호출) |
|---|---|
| ![News Intelligence](./screenshots/09_news_intelligence.png) | ![AI Research Agent](./screenshots/10_ai_research_agent.png) |

- **News Intelligence:** 10종 투자 카테고리로 분류된 15개 검증 사건(중복 보도 병합)과 투자 시사점을 관리하며 사용자 신규 클리핑을 지원합니다.
- **AI Research Agent:** `/api/agent`에서 11종 결정론적 도구를 호출해 실행 시간(`ms`), 확인 사실, 분석 해석, 누락 한계, 출처 ID를 제시하며 미등록 가상기업 질의에는 `데이터 부족 안내`로 환각을 차단합니다. (`ENABLE_LIVE_LLM=false` 기본 무료 모드)

### 11. Investment Memo, 12. Reports & 13. Data Sources — 동적 보고서 및 출처 거버넌스
| 11. Investment Memo (14섹션 동적 검토서) | 12. Reports (7종 동적 보고서 · MD/HTML/PDF) | 13. Data Sources (출처 감사 · CSV/Excel 내보내기) |
|---|---|---|
| ![Investment Memo](./screenshots/11_investment_memo.png) | ![Reports](./screenshots/12_reports.png) | ![Data Sources](./screenshots/13_data_sources.png) |

- **Investment Memo & Reports:** 14섹션 투자 검토서와 7종 보고서(산업 동향, 스타트업 비교, 기업 심층, 투자 검토서, CVC 시너지, 주간 뉴스클리핑, 데이터 품질)를 현재 데이터베이스 변경사항을 실시간 반영해 생성하고 Markdown·HTML·PDF 인쇄로 출력합니다.
- **Data Sources:** 35개 출처의 개별 원문 URL 비율(`94.3%`)과 교차검증 등록 출처 비율(`88.6%`)을 출처 ID 등록률과 분리 표기하며, 홈페이지·아카이브 자료(2건)·단독 출처(2건) 및 24개월 경과 자료 표시, 수치 충돌 감사, 수정 이력(Audit Log), CSV/Excel 내보내기 및 초기 스냅샷 복원을 제공합니다.

---

## 5. 커스텀 에이전트 스킬 (7종) 및 자동화 워크플로우 (5종)

### 정식 규격 커스텀 스킬 (`skills/<name>/SKILL.md`)
- `company-research` · `industry-research` · `funding-verification` · `cvc-synergy-analysis` · `investment-memo` · `news-clipping` · `research-quality-audit` (`scripts/audit_db.py` 실제 실행 검증 완료: 깨진 출처 `0건`, 수치 충돌 `0건`, `PASS`)
- *(※ 프로젝트 저장소 내부의 로컬 스킬이며, 전역 에이전트 시스템 정식 등록과는 구분됩니다.)*

### n8n 워크플로우 템플릿 (`automations/n8n/*.json`)
- `01_news_clipping_digest.json` · `02_new_company_research.json` · `03_company_data_refresh.json` · `04_industry_report_builder.json` · `05_source_verification_audit.json`
- *(※ n8n Import 표준 JSON 템플릿으로 제공되며, 실제 외부 n8n 서버 인스턴스에서의 라이브 실행은 미수행 상태임을 `meta.executionVerifiedInLiveN8n: false`로 명시했습니다.)*

---

## 6. 독립 산업분석 보고서 PDF

- **파일:** [`reports/VentureLens_Physical_AI_Industry_Research.pdf`](./reports/VentureLens_Physical_AI_Industry_Research.pdf) (A4 **12페이지**, **18개 섹션**, 한글 폰트 임베딩 검색·복사 가능, 클릭 가능 `/URI` 하이퍼링크 **190개**)
- **제목:** *Physical AI 기반 물류 로봇 시장 및 스타트업 경쟁력 분석 (Physical AI in Warehouse Automation: Industry Landscape and Startup Analysis)*
- **핵심 내용:** 글로벌 물류 로보틱스 시장 전망(Interact Analysis·IFR), 기존 하역 공정의 구조적 병목, Physical AI 기술 진화, 4단계 밸류체인, **Contoro Robotics · Pickle Robot · Dexterity** 심층 분석 및 동일 기준 비교, 공개 투자 이력 차트, 성장 요인·리스크, CVC 전략적 시너지 가설, 5대 영역 VDR 실사 체크리스트, 클릭 가능한 34개 검증 출처 원문 URL 목록.

---

## 7. 설치 및 실행 방법 (무료 · 무가입 · API 키 불필요)

```bash
git clone https://github.com/SICHEOL130/venturelens-ai.git
cd venturelens-ai
npm ci
npm run dev
# 브라우저에서 http://localhost:3000 접속 (ENABLE_LIVE_LLM=false 기본 무료 모드)
```

### 테스트, 보안 감사, 연구 검증 및 PDF 재현
```bash
npm audit                                         # found 0 vulnerabilities 확인
npm test                                          # Vitest 코어 6건 + 에이전트 24문항 벤치마크
npx tsc --noEmit                                  # TypeScript 엄격 타입 검사
npm run build                                     # Next.js 프로덕션 빌드
python research/run_validation_studies.py         # 연구 A·B·C 재실행
python skills/research-quality-audit/scripts/audit_db.py  # DB 출처·충돌 감사
python scripts/generate_industry_report_pdf.py    # A4 12페이지 검색·클릭 가능 산업분석 PDF 재생성
```

---

## 8. 프로젝트의 한계 및 포함 문서

- **주요 한계:** ① 비상장 스타트업의 매출·단가·표준 PPH 미공개(VDR 실사 필요), ② 오프라인 기본 모드에서의 실시간 크롤링 및 외부 유료 LLM 비교 미실행(`ENABLE_LIVE_LLM=false`), ③ n8n 워크플로우 라이브 미실행, ④ 평가 점수·CVC 시너지 가설의 개인 연구 성격(특정 CVC 공식 기준 아님). 상세: [`docs/LIMITATIONS.md`](./docs/LIMITATIONS.md)
- **전수 데이터 교정 기록:** [`DATA_CORRECTIONS.md`](./DATA_CORRECTIONS.md) — 22개 기업·21건 라운드·35건 출처 수정 전후 수치, 원문 URL, PDF 텍스트 추출 및 하이퍼링크 검증 결과
- **필수 문서 10종:**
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
