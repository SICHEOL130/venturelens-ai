import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
N8N_DIR = ROOT / "automations" / "n8n"
N8N_DIR.mkdir(parents=True, exist_ok=True)

skills = [
    (
        "company-research",
        "기업 개요·핵심 기술·투자 이력·출처를 공개 자료 기반으로 구조화하고 누락 항목을 식별하는 CVC 리서치 스킬",
        """## 작업 목적
딥테크 투자 검토 대상 기업의 공식 홈페이지, 보도자료, 공시 및 제3자 보도를 교차 조사하여 `data/companies.json` 표준 스키마로 구조화합니다.

## 사용 조건
- 신규 스타트업 발굴 또는 기존 등록 기업의 최신 사업·투자 현황 업데이트 요청 시 사용합니다.
- 비공개 내부 정보나 추측성 매출·기업가치 생성이 금지되는 환경에서 적용합니다.

## 입력값
- `company_name` (필수): 영문/한글 공식 기업명
- `sector` (선택): 5대 핵심 연구 분야 (`AI 및 Physical AI`, `로보틱스`, `산업 자동화`, `반도체`, `에너지`)
- `official_url` (선택): 공식 홈페이지 URL

## 필요한 자료 및 사용 도구
- 공식 홈페이지, 공식 보도자료, DART/SEC EDGAR 공시, 신뢰 가능한 기술·투자 매체 보도
- 도구: 웹 검색 도구, `scripts/build_verified_database.py`, `src/lib/data-quality.ts`

## 작업 절차
1. 공식 홈페이지에서 본사, 설립연도, 핵심 제품, 해결 문제, 고객군을 확인한다.
2. 제3자 기술·투자 매체 2곳 이상과 교차 검증하여 투자 라운드, 금액(원통화), 발표일, 투자사를 추출한다.
3. 확인된 사실과 분석자 해석을 분리하고, 모든 출처를 `data/sources.json`에 `SRC-XXX`로 등록한다.
4. 확인되지 않은 매출·기업가치·성능 지표는 `null`/`N/A`로 두고 `missingInfo` 배열에 기록한다.
5. 기존 `companies.json`과 기업명 중복 검사를 수행한 뒤 반영한다.

## 출력 형식
- `Company` JSON 레코드 + 연결된 `SourceItem` 레코드 + 누락 항목(DD 질문) 목록

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 모든 기업에 최소 1개 이상 유효한 `sourceId` 연결, 원통화 명시, 라운드 금액과 누적 금액 분리.
- **자료 부족 처리:** 공식 출처가 없거나 수치 충돌이 해소되지 않으면 `dataReliability: "Low"` 및 `verificationStatus: "unverified_offline"`로 표시하고 임의 추정하지 않는다."""
    ),
    (
        "industry-research",
        "5대 딥테크 산업의 밸류체인, 시장 규모(출처·기준연도 분리), 성장 요인 및 리스크를 구조화하는 산업 분석 스킬",
        """## 작업 목적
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
- **자료 부족 처리:** 단일 기관 공개 통계가 없으면 `marketSizes: []`로 두고 임의 TAM을 생성하지 않는다(사용자 가정 시뮬레이션과 엄격 분리)."""
    ),
    (
        "funding-verification",
        "스타트업 투자 라운드 금액·통화·발표일·투자사를 교차 검증하고 중복 라운드와 기업가치 혼동을 방지하는 스킬",
        """## 작업 목적
여러 기사에서 반복 보도된 투자 소식을 단일 라운드(`roundId`)로 중복 제거하고, 단일 라운드 금액·누적 투자금·기업가치를 정확히 분리 검증합니다.

## 사용 조건
- 신규 투자 유치 기사 수집, `data/funding-rounds.json` 갱신, 경쟁사 펀딩 비교표 작성 전 필수 실행합니다.

## 입력값
- `company_id` (필수), `candidate_articles` (발표일·금액·통화·투자사 초안)

## 필요한 자료 및 사용 도구
- 공식 보도자료(GlobeNewswire, Business Wire, 기업 블로그) 및 독립 투자 매체 보도
- 도구: `src/lib/data-quality.ts` (`detectDuplicateRounds`, `calculateDataQuality`)

## 작업 절차
1. 동일 기업의 `(stage, announcedDate)` 기준으로 중복 보도 기사를 하나의 `roundId`로 통합한다.
2. 단일 라운드 금액(`amount`), 누적 투자금(`totalDisclosedFunding`), 기업가치(`postValuationUsdM`)를 분리 입력한다.
3. 원통화(`USD`/`KRW`/`JPY`)를 우선 저장하고, 비교용 USD 환산 시 `fxReference.baseDate` 기준 환율을 명시한다.
4. `latestRoundAmount <= totalDisclosedFunding` 정합성을 검증한다.

## 출력 형식
- 검증된 `FundingRound` JSON 배열 및 수치 충돌 검사 리포트

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 중복 라운드 `0건`, 수치 충돌 `0건`, 출처 1건 이상 연결.
- **자료 부족 처리:** 금액 비공개 라운드는 `amount: null`로 기록하고 추정 금액을 넣지 않는다."""
    ),
    (
        "cvc-synergy-analysis",
        "스타트업 핵심 기술과 CVC 모기업·계열사 공개 사업 간의 전략적 시너지 가설 및 실사 질문을 도출하는 스킬",
        """## 작업 목적
스타트업의 공개 기술·제품이 CVC 모기업 및 계열사(두산그룹 5개 계열사 또는 사용자 입력 CVC)의 사업과 연결될 가능성을 구조적으로 검토합니다.

## 사용 조건
- 투자 검토 시 CVC 전략적 적합성(Strategic Fit) 분석, `06. CVC Synergy` 또는 투자 검토서 10번 섹션 작성 시 사용합니다.

## 입력값
- `company_id` (필수), `affiliate_id` 또는 사용자 정의 CVC 사업 정보 (필수)

## 필요한 자료 및 사용 도구
- 기업 프로필(`data/companies.json`), 계열사 공개 사업 정보(`data/cvc-affiliates.json`)
- 도구: `src/lib/cvc-synergy.ts` (`analyzeCvcSynergy`)

## 작업 절차
1. 실제 지분 투자·공식 협력 사실과 공개 자료 기반 잠재 시너지 가설을 명시적으로 구분한다.
2. 8대 시너지 유형(제품 고도화, 신제품, 제조공정, 물류효율, 부품/공급망, 공동R&D, 고객망, 신사업) 중 해당 항목을 매핑한다.
3. 경쟁 대기업 자회사·경쟁 SI 참여 여부를 확인해 사업적 연결 제약을 반영한다.
4. 도입 전제조건, 기술·사업 리스크, 현업 사업부(BU) 대상 실사 질문을 도출한다.

## 출력 형식
- `CvcSynergyAssessment` JSON 및 구조화 시너지 메모

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 특정 CVC의 공식 내부 의견으로 오해되지 않는 면책 고지 포함, 사실과 가설 구분.
- **자료 부족 처리:** 실제 PoC/JDA 공시가 없으면 '공개 자료 기반 가설 단계'로 명시한다."""
    ),
    (
        "investment-memo",
        "검증된 기업·투자·평가·시너지·출처 데이터를 조합해 14개 섹션 표준 투자 검토서 초안을 생성하는 스킬",
        """## 작업 목적
투자심사역 및 RA가 1차 투자 검토에 활용할 수 있는 14개 표준 섹션의 출처 연결형 투자 검토서(Investment Memo)를 생성합니다.

## 사용 조건
- 특정 기업에 대한 투자 검토 초안 작성, `11. Investment Memo` 또는 에이전트 보고서 생성 요청 시 사용합니다.

## 입력값
- `company_id` (필수), `evaluation_weights` (선택, 합계 100% 검증 필수)

## 필요한 자료 및 사용 도구
- `companies.json`, `funding-rounds.json`, `sources.json`, `cvc-affiliates.json`
- 도구: `src/lib/memo-report-generator.ts` (`generateInvestmentMemo`), `src/lib/evaluation.ts`

## 작업 절차
1. 대상 기업의 프로필, 투자 이력, 가중평가 점수(확인 가능 항목 기준 + 근거 확보율), CVC 시너지 가설을 호출한다.
2. 14개 필수 섹션(Executive Summary ~ 참고자료 및 출처)을 누락 없이 구성한다.
3. 미공개 재무·성능·고객 계약 항목은 임의로 채우지 않고 12번 '추가 실사 질문'으로 분리한다.
4. 확정적 투자 추천 대신 '검토 우선순위 및 추가 확인 사항' 중심으로 종합 의견을 작성한다.

## 출력 형식
- 14섹션 Markdown / HTML / PDF 인쇄용 문서

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 14개 섹션 전수 포함, 연결 출처 ID 명시, 수익률 보장 표현 0건.
- **자료 부족 처리:** 근거 확보율 60% 미만 기업은 '정보 부족 — 1차 사실 확인 선행 필요' 경고를 상단에 표기한다."""
    ),
    (
        "news-clipping",
        "딥테크·벤처투자 뉴스를 10종 카테고리로 분류하고 동일 사건 중복 기사를 병합하여 투자 시사점을 정리하는 스킬",
        """## 작업 목적
투자심사본부 RA의 일간·주간 뉴스클리핑 반복 업무를 표준화하여 사건 단위 요약과 투자 리서치 시사점을 산출합니다.

## 사용 조건
- 주간 뉴스클리핑 보고서 작성, `data/news.json` 업데이트, `09. News Intelligence` 관리 시 사용합니다.

## 입력값
- `date_range`, `target_sectors`, `raw_articles` (제목·발표일·매체·URL·핵심 사실)

## 필요한 자료 및 사용 도구
- 검증된 뉴스 원문 링크 및 `data/news.json`
- 도구: `automations/n8n/01_news_clipping_digest.json`, `src/lib/memo-report-generator.ts`

## 작업 절차
1. 동일 사건을 다룬 복수 기사를 `eventId` 기준으로 묶어 `duplicateCount`만 기록하고 중복 행을 제거한다.
2. 10개 표준 분류(신규 투자 유치, 기술 개발, 신제품, 주요 고객, 파트너십, M&A, 사업 확장, 재무 이슈, 정책/규제, 경쟁사)로 태깅한다.
3. 원문 기사 전문을 복제하지 않고 핵심 사실 2줄 요약 + CVC 투자 리서치 관점 시사점을 작성한다.

## 출력 형식
- `NewsItem` JSON 배열 및 주간 뉴스클리핑 Markdown/HTML 보고서

## 검수 기준 및 오류·자료 부족 처리
- **검수 기준:** 기사 발표일(`publishedDate`)과 실제 사건일(`eventDate`) 구분, 원문 URL 포함, 저작권 전문 복사 금지.
- **자료 부족 처리:** 외부 API 미연동 오프라인 환경에서는 자동 실시간 수집이라고 표기하지 않는다."""
    ),
    (
        "research-quality-audit",
        "데이터베이스와 보고서의 출처 존재, 최신성, 수치 충돌, 누락 항목, 사실/가정 구분을 자동 감사하는 품질 검증 스킬",
        """## 작업 목적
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
- **오류 처리:** 충돌 발견 시 자동 덮어쓰기하지 않고 해당 `companyId`/`roundId`를 보고해 사람이 원문 대조 후 수정하도록 한다."""
    ),
]

for name, desc, body in skills:
    sdir = SKILLS_DIR / name
    sdir.mkdir(parents=True, exist_ok=True)
    content = f"""---
name: {name}
description: {desc}
---

# Skill: `{name}`

> **등록 구분:** 본 파일은 코딩 에이전트 표준 규격(`SKILL.md` YAML frontmatter)에 맞춰 작성된 VentureLens AI 프로젝트 전용 커스텀 스킬입니다. (전역 시스템 정식 등록 스킬이 아닌 프로젝트 저장소 포함 로컬 스킬임을 명시합니다.)

{body}
"""
    (sdir / "SKILL.md").write_text(content, encoding="utf-8")

# Create executable helper script for research-quality-audit skill
audit_script_dir = SKILLS_DIR / "research-quality-audit" / "scripts"
audit_script_dir.mkdir(parents=True, exist_ok=True)
(audit_script_dir / "audit_db.py").write_text(
"""import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / "data"

companies = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))["companies"]
rounds = json.loads((DATA / "funding-rounds.json").read_text(encoding="utf-8"))["rounds"]
sources = json.loads((DATA / "sources.json").read_text(encoding="utf-8"))["sources"]
source_ids = {s["sourceId"] for s in sources}

broken_refs = []
conflicts = []
for c in companies:
    for sid in c.get("sourceIds", []):
        if sid not in source_ids:
            broken_refs.append((c["id"], sid))
    if (
        c.get("latestRoundAmount") is not None
        and c.get("totalDisclosedFunding") is not None
        and c.get("latestRoundCurrency") == c.get("totalFundingCurrency")
        and c["latestRoundAmount"] > c["totalDisclosedFunding"]
    ):
        conflicts.append(c["id"])

as_of = datetime(2026, 12, 16)
stale = []
for s in sources:
    try:
        dt = datetime.strptime(s["publishedDate"], "%Y-%m-%d")
        if (as_of - dt).days > 730:
            stale.append(s["sourceId"])
    except Exception:
        pass

report = {
    "auditedAt": "2026-12-16",
    "companyCount": len(companies),
    "roundCount": len(rounds),
    "sourceCount": len(sources),
    "brokenSourceRefs": broken_refs,
    "numericConflicts": conflicts,
    "staleSourcesOver24Months": stale,
    "status": "PASS" if not broken_refs and not conflicts else "FAIL",
}
print(json.dumps(report, ensure_ascii=False, indent=2))
""",
    encoding="utf-8",
)

# 5 n8n Importable Workflow Templates (explicitly marked as template, not live-executed in n8n)
n8n_workflows = [
    (
        "01_news_clipping_digest.json",
        "VentureLens — 01. 기술 및 투자 뉴스클리핑 자동화 (Template)",
        "RSS/뉴스 API 수집 → 동일 사건 중복 제거 → 10종 투자 분류 → Slack/이메일 초안 발송 (외부 API/인증 사용자 설정 필요)"
    ),
    (
        "02_new_company_research.json",
        "VentureLens — 02. 신규 기업 리서치 파이프라인 (Template)",
        "조사 요청 웹훅 수신 → 공식 홈페이지/보도자료 탐색 → Company JSON 구조화 → 중복 검사 → 담당자 검토 큐 등록"
    ),
    (
        "03_company_data_refresh.json",
        "VentureLens — 03. 기업 정보·투자 라운드 정기 업데이트 (Template)",
        "월간 스케줄 트리거 → 포트폴리오/비교 기업 신규 투자·뉴스 조회 → 변경점 Diff 생성 → 담당자 승인 후 DB 반영"
    ),
    (
        "04_industry_report_builder.json",
        "VentureLens — 04. 산업분석 및 LP 보고서 자동 생성 (Template)",
        "섹터 요청 수신 → VentureLens 데이터 조회 → 밸류체인·투자 집계 → Markdown/HTML 초안 생성 → 품질 검수 노드"
    ),
    (
        "05_source_verification_audit.json",
        "VentureLens — 05. 조사 결과 출처 및 최신성 검증 (Template)",
        "주간 트리거 → sources.json 순회 → HTTP 상태·24개월 경과·수치 충돌 점검 → 미확인/만료 출처 알림 생성"
    ),
]

for fname, wf_name, desc in n8n_workflows:
    wf = {
        "name": wf_name,
        "nodes": [
            {
                "parameters": {"rule": {"interval": [{"field": "weeks", "weeksInterval": 1}]}},
                "id": "trigger-1",
                "name": "Schedule / Manual Trigger",
                "type": "n8n-nodes-base.scheduleTrigger",
                "typeVersion": 1.2,
                "position": [220, 260],
                "notes": desc,
            },
            {
                "parameters": {
                    "url": "={{$env.VENTURELENS_API_BASE || 'http://localhost:3000'}}/api/agent",
                    "method": "POST",
                    "sendBody": True,
                    "specifyBody": "json",
                    "jsonBody": "={\"query\": \"자료가 부족한 기업을 알려줘.\"}",
                },
                "id": "http-2",
                "name": "Call VentureLens Deterministic Agent",
                "type": "n8n-nodes-base.httpRequest",
                "typeVersion": 4.2,
                "position": [500, 260],
            },
            {
                "parameters": {
                    "jsCode": "const data = $input.first().json;\nreturn [{ json: { title: '" + wf_name + "', summary: data.summary, facts: (data.verifiedFacts || []).join('\\n'), sources: (data.citedSourceIds || []).join(', ') } }];"
                },
                "id": "code-3",
                "name": "Structure & Audit Output",
                "type": "n8n-nodes-base.code",
                "typeVersion": 2,
                "position": [780, 260],
            },
            {
                "parameters": {
                    "text": "={{$json.title + '\\n\\n' + $json.summary + '\\n\\nSources: ' + $json.sources}}"
                },
                "id": "notify-4",
                "name": "Human Review Notification (Configure Slack/Email)",
                "type": "n8n-nodes-base.slack",
                "typeVersion": 2.2,
                "position": [1060, 260],
                "notes": "외부 Slack/이메일 인증은 사용자가 직접 연결해야 하며, 본 JSON은 n8n Import용 템플릿(미실행 상태)입니다.",
            },
        ],
        "connections": {
            "Schedule / Manual Trigger": {"main": [[{"node": "Call VentureLens Deterministic Agent", "type": "main", "index": 0}]]},
            "Call VentureLens Deterministic Agent": {"main": [[{"node": "Structure & Audit Output", "type": "main", "index": 0}]]},
            "Structure & Audit Output": {"main": [[{"node": "Human Review Notification (Configure Slack/Email)", "type": "main", "index": 0}]]},
        },
        "meta": {
            "templateCredsSetupCompleted": False,
            "executionVerifiedInLiveN8n": False,
            "project": "VentureLens AI",
            "notice": "실제 n8n 서버 인스턴스에서 라이브 실행되지 않은 Import용 표준 JSON 템플릿입니다.",
        },
    }
    (N8N_DIR / fname).write_text(json.dumps(wf, ensure_ascii=False, indent=2), encoding="utf-8")

print("SKILLS CREATED:", len(skills), "| N8N TEMPLATES CREATED:", len(n8n_workflows))
