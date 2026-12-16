# 데이터 사전 (`DATA_DICTIONARY.md`)

> **기준일:** 2026-12-16 | **저장 형식:** JSON (`data/*.json`) 및 UTF-8 BOM CSV (`data/*.csv`)

## 1. 핵심 데이터 파일 구성
| 파일명 | 레코드 수 | 설명 |
|---|---:|---|
| `data/companies.json` / `.csv` | 22개사 | 실제 공개 딥테크 기업 프로필(두산 포트폴리오 9사 · 비교 기업 13사) |
| `data/funding-rounds.json` / `.csv` | 21건 | 중복 제거된 단일 투자 라운드 이력(원통화·환산 USD·밸류에이션 분리) |
| `data/sources.json` / `.csv` | 35건 | 기업·라운드·뉴스·시장규모의 독립 출처 레지스트리 (`urlGranularity` 및 `verificationStatus` 포함) |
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
