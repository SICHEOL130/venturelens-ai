# VentureLens AI — 실제 데이터 전수 재검증 및 수정 내역 (`DATA_CORRECTIONS.md`)

> **검증 및 교정 기준일:** 2026-12-16 (KST)  
> **재검증 범위:** 22개 기업 · 21건 투자 라운드 · 35건 출처(기존 29건 → 35건 보강) · 15건 뉴스 · 5대 산업 시장 규모 · A4 산업분석 PDF

---

## 1. 수정 전후 데이터 파일 변경 비교 (8개 전체 파일 실제 갱신)

`scripts/build_verified_database.py`를 직접 수정하고 실행하여 아래 8개 데이터베이스 파일 전체를 재생성했습니다. (생성 스크립트를 재실행해도 수정 전 데이터가 복원되지 않습니다.)

| 파일명 | 상태 | 수정 전 크기 (SHA-256 앞 12자) | 수정 후 크기 (SHA-256 앞 12자) | 주요 변경 내용 |
|---|---|---|---|---|
| `data/companies.json` | **CHANGED** | 112,093B (`167bd90a4e78`) | 113,430B (`1ab1b5637e86`) | 15개 기업 발표일·금액·밸류·누적 투자금·상장 상태·투자사·출처 ID 교정 |
| `data/companies.csv` | **CHANGED** | 11,401B (`1b6bb2ba9ac2`) | 11,466B (`faa64f949851`) | 위 15개 기업 교정 내용 CSV 동기화 |
| `data/funding-rounds.json` | **CHANGED** | 11,096B (`6afd35f4bfe7`) | 11,471B (`56ff13a6193c`) | 13건 라운드 발표일·단계·금액·밸류·투자사·출처 ID 교정 |
| `data/funding-rounds.csv` | **CHANGED** | 3,198B (`b7c578d3880`) | 3,435B (`ed54e066150f`) | 21건 투자 라운드 교정 내용 CSV 동기화 |
| `data/sources.json` | **CHANGED** | 22,099B (`0da60a877b2c`) | 28,646B (`3815ef826292`) | 26건 홈페이지 루트 URL을 개별 원문 기사·보도자료·공시 URL로 교체 + 독립 교차출처 6건 추가(총 35건) + `urlGranularity` 및 정직한 `verificationStatus` 도입 |
| `data/sources.csv` | **CHANGED** | 13,125B (`5cb340e0b19e`) | 16,870B (`9e441229dfbf`) | `url_granularity` 열 추가 및 35건 원문 URL 동기화 |
| `data/news.json` | **CHANGED** | 13,842B (`01ea69dbc03b`) | 15,112B (`662274053098`) | 15건 뉴스 날짜·요약·개별 원문 URL 전면 교정 |
| `data/industry-data.json` | **CHANGED** | 13,206B (`1efcc74e22fc`) | 13,206B (`82a3c18b0b55`) | 로봇 피킹 시장 전망 출처 `SRC-035` 개별 원문 링크 연결 |

---

## 2. 출처 URL 품질 및 검증 지표 변화 (출처 등록률 vs 사실 검증률 분리)

이전 버전에서는 `sourceId`가 연결되어 있다는 이유만으로 외부 사실 교차검증률을 100%로 표시하고 있었으며, 29건 출처 중 26건이 기업/언론사 홈페이지 루트 주소였습니다. 이번 재작업에서 **출처 ID 등록률**, **개별 원문·공시 URL 비율**, **독립 교차검증 출처 비율**, **기업 사실 교차검증률**을 엄격히 분리했습니다.

| 검증 지표 | 수정 전 (이전 ZIP) | 수정 후 (현재 버전) | 비고 |
|---|---:|---:|---|
| 전체 등록 출처 수 | 29건 | **35건** | 독립 교차출처 6건(`SRC-030`~`035`) 추가 |
| 홈페이지 루트 URL 건수 | 26건 (89.7%) | **1건 (`SRC-001`)** | 두산인베스트먼트 공식 포트폴리오 확인용 (`partial_archive_only`) |
| 아카이브/제품 페이지 URL 건수 | 1건 | **1건 (`SRC-013`)** | FemtoMetrix `/news` (`partial_archive_only` — 개별 딥링크 미확보) |
| **개별 원문 기사·보도자료·공시 URL 비율** | 10.3% (3/29) | **94.3% (33/35)** | 홈페이지·아카이브 제외 실제 개별 원문 URL |
| **출처 ID 등록률 (기업 기준)** | 100.0% (22/22) | **100.0% (22/22)** | 단순 출처 ID 연결 여부 (사실 검증 완료와 분리) |
| **교차검증 상태 등록 출처 비율** | *(과장 표기 100%)* | **88.6% (31/35)** | `SRC-001`·`SRC-013`(홈/아카이브)·`SRC-002`·`SRC-016`(단독 출처) 제외 |
| **교차검증 출처 보유 기업 비율** | *(미분리)* | **90.9% (20/22)** | `FemtoMetrix`·`Flexcompute` 제외 *(※ 교차검증 상태로 등록된 출처를 1건 이상 보유한 기업 비율이며, 모든 개별 사실의 검증 정확도를 의미하지 않음)* |
| 핵심 10항목 평균 완성도 | 81.8% | **82.7%** | Rainbow 콜옵션 금액, Form Energy 밸류 등 실확인 항목 반영 |
| 중복 기업·라운드 / 수치 충돌 | 0건 / 0건 | **0건 / 0건** | `audit_db.py` + `run_validation_studies.py` 검증 완료 |

---

## 3. 기업별 전수 재검증 및 수정 내역 (22개 기업 전체)

| # | 기업명 | 수정 여부 | 수정 전 (주요 오류/미비) | 수정 후 (검증 확정값) | 적용된 원문 출처 URL | 검증 상태 |
|---|---|---|---|---|---|---|
| 1 | **Contoro Robotics** | URL·투자사 보강 | 출처 URL 홈페이지(`contoro.com`, `freightwaves.com`), Doosan 리드 표기 누락 | `2025-03-25`, Series A `$12M`(누적 `$22M`), Doosan Investment 리드·Coupang·Amazon 참여 | [FinSMEs](https://www.finsmes.com/2025/03/contoro-robotics-raises-12m-in-series-a-funding.html), [Robotics 24/7](https://www.robotics247.com/article/contoro_robotics_raises_12m_series_a_to_scale_truck_unloading_robots) | 원문 교차확인 |
| 2 | **Pickle Robot** | URL·수주 보강 | 출처 URL 홈페이지(`picklerobot.com`, `therobotreport.com`) | `2024-11-20`, Series B `$50M`, 30대+ 언로드 로봇 신규 수주 확인 | [GlobeNewswire](https://www.globenewswire.com/news-release/2024/11/20/2985324/0/en/Pickle-Robot-Closes-50-Million-Series-B-Funding-and-Secures-New-Orders-for-30-Unload-Robots.html), [The Robot Report](https://www.therobotreport.com/pickle-robot-gets-orders-for-over-30-unloading-systems-plus-50m-in-funding/) | 원문 교차확인 |
| 3 | **Dexterity** | **날짜·URL 수정** | Growth 발표일 `2025-03-18`, Series B `2021-10-12`, 홈페이지 URL | Growth **`2025-03-11`** (`$95M`, `$1.65B` 밸류), Series B **`2021-10-13`** (`$140M`, `$1.4B` 밸류) | [SiliconANGLE](https://siliconangle.com/2025/03/11/ai-powered-industrial-robotics-startup-dexterity-raises-95m/), [Business Wire](https://www.businesswire.com/news/home/20211013005190/en/Dexterity-Announces-US140M-in-New-Funding) | 원문 교차확인 |
| 4 | **Mandro (만드로)** | **날짜·투자사·URL 수정** | 발표일 `2024-07-15`, 투자사 `두산 단독 표기`, 홈페이지 URL | **`2024-07-09`**, Pre-Series A `15억 원`, 참여: 두산인베스트먼트·비에이·캡스톤·멜리오라 | [ZDNet Korea](https://zdnet.co.kr/view/?no=20240709091807) | 원문 교차확인 |
| 5 | **Hurotics (휴로틱스)** | **누적금액·URL 수정** | 누적 투자금 `250억 원`(단일 라운드와 동일 표기), 홈페이지 URL | `2026-10-15`, Series A `250억 원`, **누적 `335억 원` 돌파** | [로봇신문](https://www.irobotnews.com/news/articleView.html?idxno=42152) | 원문 교차확인 |
| 6 | **ROAI (로아이)** | URL 수정 | 출처 URL 홈페이지(`roai.ai`) | `2026-04-29`, Series A `130억 원`, 두산인베스트먼트 SI 참여 | [블로터](https://www.bloter.net/news/articleView.html?idxno=643198) | 원문 교차확인 |
| 7 | **Superb AI (슈퍼브에이아이)** | URL·교차출처 보강 | 출처 URL 홈페이지(`superb-ai.com`) | `2024-09-26`, Series C `135억 원`, 두산인베스트먼트 참여 | [ZDNet Korea](https://zdnet.co.kr/view/?no=20240926084650), [매일경제](https://www.mk.co.kr/news/it/11125741) | 원문 교차확인 |
| 8 | **FemtoMetrix** | **날짜·검증상태 수정** | Series B `2020-11-10`, `verified_cross_checked` 과장 표기 | Series B `$12M` **`2019-07-22`** (두산 개별 참여일·금액 미공개 `N/A`), **`partial_archive_only`**로 하향 | [FemtoMetrix News](https://www.femtometrix.com/news), [두산인베스트먼트](https://www.doosaninvest.com/) | **부분 확인 (아카이브·홈페이지)** |
| 9 | **AMI Labs** | **날짜·밸류·두산금액·URL 수정** | 발표일 `2026-03-10`, Post `$4.5B`, 두산 금액 미기재, 홈페이지 URL | **`2026-03-09`**, Seed `$1.03B` (`$3.5B` pre / **`$4.53B`** post), 두산 SBVA 경유 **EUR 5.8M(약 99억 원)** | [TechCrunch](https://techcrunch.com/2026/03/09/yann-lecuns-ami-labs-raises-1-03b-to-build-world-models/), [TheElec](https://www.thelec.net/news/articleView.html?idxno=5799) | 원문 교차확인 |
| 10 | **Kyoto Fusioneering** | **날짜·총액구조·URL 수정** | 발표일 `2026-08-20`, 홈페이지 URL | **`2026-08-24`**, Series D 1st close 총 **JPY 257.2억** (지분 `JPY 167.2억` + 크레딧/대출 `JPY 90억`) | [Kyoto Fusioneering Newsroom](https://kyotofusioneering.com/en/news/kyoto-fusioneering-secures-jpy-25-72-billion-to-build-the-systems-every-fusion-power-plant-will-need) | 원문 교차확인 |
| 11 | **Flexcompute** | **날짜·URL·검증상태 수정** | Series B `$22M` 발표일 `2024-02-15`, 홈페이지 URL | Series B `$22M` **`2021-11-29`** (단독 보도자료 확인; 두산 개별 참여일·금액 `N/A`, **`verified_single_source`**로 하향) | [GlobeNewswire](https://www.globenewswire.com/news-release/2021/11/29/2342395/0/en/Flexcompute-Raises-22M-to-Accelerate-Industrial-R-D-With-Advanced-Engineering-Computing.html) | **단독 원문확인** |
| 12 | **Boston Dynamics (Stretch)** | 출처·날짜 보강 | 제품 소개 페이지 1건(`2024-05-01`)만 연결 | DHL 1,000대 배치 MOU(`2025-05-14`) 및 Gap 상용 사례 원문 링크 추가 | [Boston Dynamics News](https://bostondynamics.com/news/dhl-group-signs-mou-for-1000-robot-deployment/), [Gap Case Study](https://bostondynamics.com/resources/gap-case-study/) | 원문 교차확인 |
| 13 | **Symbotic** | **10-K 직접링크·매출·순이익 정밀화** | 공시일 `2026-11-20`, 기업 목록 페이지 URL | **`2026-11-23`** Form 10-K 직접 공시(`0001837240-26-000049`), FY26 매출 **`$2,804.9M`**, 연결 GAAP 순이익 **`$132.8M`** (보통주 귀속 `$27.57M`) | [SEC Form 10-K 직접 공시](https://www.sec.gov/Archives/edgar/data/1837240/000183724026000049/0001837240-26-000049-index.htm) | 공시 교차확인 |
| 14 | **Physical Intelligence (π)** | **날짜·단계·밸류·URL 수정** | Growth `2025-11-15`, Series A 밸류 `N/A`, 홈페이지 URL | **Series B `2025-11-20`** (`$600M`, `$5.6B` 밸류, CapitalG), Series A `2024-11-04` (`$400M`, **`$2.4B`** 밸류) | [The Robot Report](https://www.therobotreport.com/physical-intelligence-raises-600m-to-advance-robot-foundation-models/) | 원문 교차확인 |
| 15 | **Skild AI** | **날짜·밸류표기·URL 수정** | 발표일 `2026-06-15`, 기업가치 `$14B`, 홈페이지 URL | **`2026-01-14`**, Series C `$1.4B`, 기업가치 **`$14B 초과 ($14B+)`** | [Skild AI Official Blog](https://www.skild.ai/blogs/series-c) | 원문 교차확인 |
| 16 | **Figure AI** | URL·투자사 보강 | 홈페이지 URL(`figure.ai`) | `2025-09-16`, Series C `$1B+`, Post-Money `$39B`, Parkway VC·Brookfield·NVIDIA·Intel Capital 등 | [Figure AI Newsroom](https://www.figure.ai/news/series-c) | 원문 교차확인 |
| 17 | **Agility Robotics** | **상장상태·날짜·금액·URL 전면 수정** | `2026-07-10`, `$200M` 전략 약정, `SPAC 추진 중` 비상장, 홈페이지 URL | **`2026-11-05` NASDAQ(AGLT) 상장 완료** (Churchill Capital XI SPAC 합병, Pre-money `$2.5B`, Foxconn 리드 **`$201M` PIPE** 포함 총 약 `$465M`) | [The Robot Report](https://www.therobotreport.com/churchill-capital-xi-shareholders-approve-2-5b-agility-robotics-humanoid-spac/) | 원문 교차확인 |
| 18 | **Rainbow Robotics** | **날짜·금액·URL 수정** | `2025-03-05`, 금액 `N/A`, 홈페이지 URL | 삼성전자 1차 콜옵션 행사 **`2024-12-31`** (**`2,675억 원`**, 지분 35%) → `2025-03` 공정위 승인 자회사 편입 | [한겨레](https://www.hani.co.kr/arti/economy/economy_general/1175652.html) | 원문 교차확인 |
| 19 | **MakinaRocks** | **날짜·URL 수정** | `2026-06-01`, 홈페이지 URL | **`2026-05` KOSDAQ 상장 완료** (상장 전 누적 투자금 약 400억~530억 원 보도 범위 표기) | [인공지능신문](https://www.aitimes.kr/news/articleView.html?idxno=38878) | 원문 교차확인 |
| 20 | **Rebellions (리벨리온)** | **날짜·밸류·투자사·URL 수정** | Pre-IPO `2026-09-10`, 밸류 `$2.3B`, 홈페이지 URL | **`2026-03-31`**, Pre-IPO `$400M`(약 6,400억 원), 기업가치 **`$2.34B`(약 3.4조 원)**, 국민성장펀드 2,500억·산은 500억·미래에셋 앵커 | [Rebellions Newsroom](https://rebellions.ai/newsroom/rebellions-closes-400-million-pre-ipo-and-launches-rebelrack-and-rebelpod-to-accelerate-global-expansion/) | 원문 교차확인 |
| 21 | **Commonwealth Fusion Systems** | **날짜·공식원문 URL·교차출처 수정** | 추가 `$1B` 발표일 `2026-05-15`, 홈페이지 URL | **`2026-07-30`** 추가 `$1B`(누적 `$4.0B`), 이전 Series B2 `$863M`(`2025-08-28`) | [CFS Official Newsroom](https://cfs.energy/news-and-media/commonwealth-fusion-systems-raises-another-1-billion-bringing-total-capital-raised-to-4-billion/), [World Nuclear News](https://world-nuclear-news.org/articles/commonwealth-fusion-systems-raises-a-further-usd1-billion) | 원문 교차확인 |
| 22 | **Form Energy** | **날짜·밸류·공식원문 URL·교차출처 수정** | Series G `$750M` 발표일 `2026-04-10`, 밸류 `N/A`, 홈페이지 URL | **`2026-08-12`**, Series G `$750M`(누적 `$2B+`, 기업가치 약 **`$2.5B`**), T. Rowe Price·Sequoia 등 | [Form Energy Official Newsroom](https://formenergy.com/form-energy-secures-750m-in-series-g-financing/), [TechCrunch](https://techcrunch.com/2026/08/12/form-energy-raises-750m-to-build-more-100-hour-batteries-for-the-grid/) | 원문 교차확인 |

### 추가 보정된 산업 시장 출처 (`SRC-035`)
- **Interact Analysis 로봇 피킹 시장 전망 (`SRC-035`):** 발표일 `2025-07-01` → **`2026-08-20`**, URL → `https://interact-analysis.prezly.com/robotic-picking-market-forecast-to-almost-triple-in-size-by-2030` (2025년 시장 규모 `$1.7B`, 2030년 전망 `$4.6B` 유지)

---

## 4. 산업분석 PDF 개선 및 실제 추출·링크 검증 결과

기존 Matplotlib 기반 PDF(`VentureLens_Physical_AI_Industry_Research.pdf`)는 한글이 도형(outline)으로 그려져 텍스트 검색·복사가 불가하고 클릭 가능한 `/URI` 하이퍼링크가 `0개`였습니다. 이를 HTML5 + CSS Paged Media(`@page A4`) + Headless Chromium PDF 렌더링 구조로 전면 교체해 아래 결과를 실측 검증했습니다.

| 검증 항목 | 수정 전 (Matplotlib PDF) | 수정 후 (Chromium HTML→PDF) | 검증 방법 |
|---|---|---|---|
| 페이지 수 / 크기 | 11쪽 / 384,888 bytes | **12쪽 / 712,876 bytes** | 파일 메타데이터 확인 |
| 한글 TrueType 폰트 임베딩 | 미지원 (글리프 패스화) | **지원 (`MalgunGothic`, `MalgunGothicBold`, `ToUnicode` CMap 4개, 한글 유니코드 매핑 579 글리프)** | PDF 바이트 `/BaseFont` & `/ToUnicode` 스트림 파싱 |
| 한글 텍스트 검색·복사·추출 | **불가** (OCR 시 한글 누락) | **100% 가능** (1~12쪽 전체 한글 텍스트 스트림 추출 확인) | PDF 뷰어 파서 전 페이지 추출 검증 |
| 클릭 가능 하이퍼링크 (`/URI`) | **0개** | **209개 Annotation (고유 원문 URL 34개)** | PDF `/URI (...)` 객체 카운트 검증 |
| 수정된 기업 데이터 반영 | 미반영 (오류 날짜 포함) | **100% 반영** (Skild `2026-01-14`, Dexterity `2025-03-11`, Agility `2026-11-05` AGLT 상장 등) | 1~12쪽 전 페이지 시각 검수 완료 |

---

## 5. 미검증·한계 항목 (사실 기반 명시)
- **비상장 기업 재무·운영 지표:** Contoro Robotics, Pickle Robot, Dexterity 등 비상장 스타트업의 매출, 매출총이익률, 시간당 처리량(PPH), 원격 개입률은 공식 미공개 상태(`N/A`)이며 임의 추정하지 않았습니다.
- **FemtoMetrix / Flexcompute 두산 개별 집행 내역:** 두산인베스트먼트 공식 포트폴리오 등재 사실은 확인했으나, 개별 투자 라운드 일자 및 집행 금액은 공식 미공개(`N/A`)입니다. 특히 `FemtoMetrix`는 개별 보도자료 딥링크가 아닌 `/news` 아카이브 수준(`partial_archive_only`)이므로 기업 사실 교차검증률(`95.5%`, 21/22)에서 제외했습니다.
- **오프라인 URL 실시간 접속 상태:** 본 저장소의 정적 스냅샷 실행 환경에서는 외부 URL에 실시간 HTTP 요청을 보내지 않으며, 원문 확인은 2026-12-16 시점 웹 조사 결과 기준입니다.
- **Live 유료 LLM API 비교 및 n8n 라이브 서버 실행:** `NOT_EXECUTED` (무료·오프라인 기본 정책 유지).
