# 시스템 아키텍처 (`ARCHITECTURE.md`)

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
