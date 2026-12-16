# 테스트 및 실제 검증 기록 (`TESTING_AND_VALIDATION.md`)

> **검증 일시:** 2026-12-16 (KST) | **런타임:** Node.js `v24.16.0` (LTS) · Python `3.13` · Next.js `15.5.31` · Vitest `5.1.2`

## 1. 자동화 테스트·보안·빌드 검증 결과
| 검증 항목 | 실행 명령어 | 실제 결과 | 비고 |
|---|---|---|---|
| npm 보안 감사 | `npm audit` | **PASS (`0 vulnerabilities`)** | Next 15.5.31 · React 19.2.9 · SheetJS 0.20.3 · PostCSS 8.5.35 |
| TypeScript 타입 검사 | `tsc -p tsconfig.json --noEmit` | **PASS (`0 error`)** | 엄격 모드(`strict: true`) |
| 프로덕션 빌드 | `npm run build` | **PASS (`20.6s`, 5/5 정적 페이지)** | 경고·오류 0건 |
| 단위·통합·에이전트 테스트 | `npm test` (`Vitest 5.1.2`) | **PASS (`7/7` 테스트, 에이전트 `24/24`)** | 코어 엔진 6건 + 에이전트 24문항 벤치마크 100.0% |
| Python 검증 연구 (A·B·C) | `python research/run_validation_studies.py` | **PASS** | 출처 ID 등록 `100.0%`, 원문 URL `94.3%`, 교차검증 출처 `88.6%`, 교차검증 출처 보유 기업 `90.9%`, 완성도 `82.7%`, 재무 `6/6` |
| 커스텀 스킬 품질 감사 | `python skills/research-quality-audit/scripts/audit_db.py` | **PASS** | 깨진 출처 `0건`, 수치 충돌 `0건`, 홈페이지·아카이브 2건(`SRC-001`, `SRC-013`) 및 단독 출처 2건(`SRC-002`, `SRC-016`) 분리 |
| A4 산업분석 PDF 생성 | `python scripts/generate_industry_report_pdf.py` | **PASS (A4 12페이지, 719,358 bytes)** | `MalgunGothic` TrueType 임베딩(`ToUnicode` CMap 4개), 한글 추출 100%, 클릭 가능 `/URI` 하이퍼링크 190개(고유 URL 34개) |

## 2. 실제 브라우저 전수 기능 및 반응형 검증 (`http://localhost:3200`)
프로덕션 빌드 서버(`npm run start -- -p 3200`)를 띄워 실제 브라우저 환경에서 **전체 13개 메뉴, 업로드·중복·오류 차단, 동적 계산, 보고서 다운로드, 모바일 뷰포트**를 직접 실행 검증했습니다.

| 검증 영역 | 실제 검증 시나리오 | 결과 | 확인된 세부 동작 |
|---|---|---|---|
| 전체 13개 메뉴 탐색 | `01. Overview` ~ `13. Data Sources` 전수 이동 및 13장 스크린샷 촬영·시각 검수 | **ALL PASS (13/13)** | 모든 메뉴 정상 렌더링, 콘솔·네트워크 오류 `0건` |
| Deal Sourcing 검색·업로드 | 키워드 `하역` 검색 → `vl_upload_test.csv` 업로드 | **PASS** | 신규 기업 1건 반영, 기존 기업 중복 1건 차단, 필수 항목 누락 오류 1건 차단 |
| Company Analysis & Competitor | Contoro·Pickle·Dexterity 심층 분석 및 3사 비교 | **PASS** | 확인 사실/분석 해석 분리, 미공개 항목 `N/A`/`비교 불가` 표기 |
| CVC Synergy | Contoro Robotics × 두산로보틱스 선택 및 시너지 분석 | **PASS** | 공개 투자 사실과 잠재 시너지 가설 분리, 타 CVC 추가 가능 |
| Investment Evaluation | 6개 항목 가중치(합 100%)·근거 확보율·민감도 테이블 | **PASS** | 미공개 재무 `N/A` 제외 가중평균 및 근거 확보율(`83.3%`) 동시 표시 |
| Financial Analysis | Base / Bull / Bear 시나리오 전환 및 수식 검증 | **PASS** | Base `5.85x / 42.37% / 72개월`, Bull `14.08x`, Bear `1.14x / 2.21% / 45개월` 실시간 일치 |
| AI Research Agent | 비교 질의 + 미등록 가상기업(`존재하지않는가상기업XYZ`) 질의 | **PASS** | HTTP 200, `compare_companies()` 실행 및 가상기업 `데이터 부족 안내`(환각 0건) |
| Investment Memo & Reports | 14섹션 투자 검토서·동적 산업/품질 보고서 생성 및 MD/HTML 다운로드 | **PASS** | DB 수치 실시간 연동 생성 및 파일 다운로드 정상 |
| Data Sources 거버넌스 | 35건 출처 필터·CSV/Excel 내보내기·초기 DB 복원 | **PASS** | 초기 DB(22사·35출처) 정상 복원, 홈페이지·아카이브/단독출처/오프라인 미확인 구분 준수 |
| 모바일 반응형 (`390×844`) | 모바일 뷰포트에서 사이드바 드로어 및 주요 화면 확인 | **PASS** | 가로 넘침(Horizontal Overflow) `0px` |

## 3. 테스트 실행 중 발견·수정한 실제 결함
1. **에이전트 라우팅 3건 교정 (`src/lib/research-agent.ts`):** 최초 24문항 실행 시 21/24 통과 → ① "로보틱스 분야" 질의가 두산로보틱스 계열사 시너지로 오분류된 버그, ② "Dexterity 투자 검토 리스크" 질의가 투자 이력 분기에 선매칭된 버그, ③ 미등록 기업 안내 문구 통일 수정 후 **24/24 (100%)** 달성.
2. **PDF 한글 텍스트 추출 불가 및 클릭 링크 0개 교정 (`scripts/generate_industry_report_pdf.py`):** 기존 Matplotlib 기반 PDF에서 한글 텍스트 검색·복사가 불가하고 `/URI` 하이퍼링크가 0개였던 문제를 HTML5 + CSS `@page A4` + Headless Chromium PDF 생성 구조로 전면 교체하여 한글 TrueType 임베딩(`ToUnicode`) 및 클릭 가능 `/URI` 하이퍼링크 **190개** 확보(A4 12페이지).
3. **스크린샷 매핑 불일치 교정 (`screenshots/`):** 13장 전수 시각 검수 중 `04`·`05`·`06`·`07`·`09`·`11`번 파일 매핑 밀림을 발견해 4개 화면을 데스크톱 `1280×800`에서 정확히 재촬영하고 13장 전체 1:1 시각 검증 완료.

## 4. 미실행 항목 (사실 기반 명시)
- **Live 유료 LLM API(OpenAI/Claude/Gemini) 비교 실험:** `NOT_EXECUTED` (유료 API 미사용 및 `ENABLE_LIVE_LLM=false` 정책)
- **n8n 실서버(Live Server) 워크플로우 실행 테스트:** `NOT_EXECUTED` (JSON 스키마·노드 구조 검증까지만 수행, 라이브 실행은 미검증)
- **외부 신규 URL 실시간 HTTP 접속 검증:** 오프라인 기본 데모 정책상 미실행 (`unverified_offline` 표기)
