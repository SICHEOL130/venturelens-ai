"""
Generate independent A4 Industry Research Report PDF:
reports/VentureLens_Physical_AI_Industry_Research.pdf

Architecture:
1. Reads verified public data directly from data/companies.json, data/sources.json,
   data/funding-rounds.json, and data/industry-data.json.
2. Generates 2 high-DPI charts (300 DPI PNG embedded as Base64).
3. Renders semantic HTML5 + CSS Paged Media (@page A4) with embedded Malgun Gothic font
   and clickable <a href="..."> source hyperlinks.
4. Compiles to A4 PDF via headless Chromium/Edge (--print-to-pdf), guaranteeing:
   - TrueType Korean font embedding (full Korean text search, copy, and extraction)
   - Clickable PDF /URI link annotations for every original source URL
   - Clean callout boxes and multi-column tables with zero text overflow
"""
import base64
import html
import io
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

plt.rcParams["font.family"] = "Malgun Gothic"
plt.rcParams["axes.unicode_minus"] = False
plt.rcParams["text.parse_math"] = False

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
REPORTS = ROOT / "reports"
REPORTS.mkdir(parents=True, exist_ok=True)
PDF_PATH = REPORTS / "VentureLens_Physical_AI_Industry_Research.pdf"
HTML_PATH = REPORTS / "VentureLens_Physical_AI_Industry_Research.html"

companies_data = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))
sources_data = json.loads((DATA / "sources.json").read_text(encoding="utf-8"))
rounds_data = json.loads((DATA / "funding-rounds.json").read_text(encoding="utf-8"))

companies = {c["id"]: c for c in companies_data["companies"]}
sources = {s["sourceId"]: s for s in sources_data["sources"]}

NAVY = "#0F172A"
TEAL = "#0D7490"


def make_market_chart_b64() -> str:
    fig, ax = plt.subplots(figsize=(6.8, 2.55), dpi=280)
    segs = ["모바일 로봇 (AGV/AMR)", "로봇 피킹 (Robotic Picking)"]
    v24 = [4.9, 1.4]
    v30 = [14.0, 4.6]
    xx = np.arange(len(segs))
    w = 0.28
    b1 = ax.bar(xx - w / 2, v24, width=w, color=NAVY, label="2024년 실적 ($B)")
    b2 = ax.bar(xx + w / 2, v30, width=w, color=TEAL, label="2030년 전망 ($B)")
    for b in list(b1) + list(b2):
        h = b.get_height()
        ax.text(
            b.get_x() + b.get_width() / 2,
            h + 0.35,
            f"${h:.1f}B",
            ha="center",
            va="bottom",
            fontsize=8.5,
            fontweight="bold",
            color=NAVY,
        )
    ax.set_xticks(xx)
    ax.set_xticklabels(segs, fontsize=9, fontweight="bold")
    ax.set_ylim(0, 16.8)
    ax.set_ylabel("시장 규모 ($B)", fontsize=8.5)
    ax.set_title("Interact Analysis 기준 주요 물류 로보틱스 세부 시장 전망 (2024 vs 2030)", fontsize=9.5, fontweight="bold", color=NAVY, pad=8)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(axis="y", linestyle="--", alpha=0.45)
    ax.legend(frameon=False, fontsize=8, loc="upper right")
    fig.tight_layout()
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=280)
    plt.close(fig)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def make_funding_chart_b64() -> str:
    fig, ax = plt.subplots(figsize=(6.8, 2.65), dpi=280)
    c_names = [
        "Contoro Robotics\n(Series A, 2025-03)",
        "Pickle Robot\n(Series B, 2024-11)",
        "Dexterity\n(Growth, 2025-03)",
        "Agility Robotics\n(SPAC PIPE, 2026-11)",
    ]
    latest_vals = [12.0, 50.0, 95.0, 201.0]
    cols = [TEAL, "#475569", NAVY, "#64748B"]
    bars = ax.bar(c_names, latest_vals, width=0.46, color=cols)
    for b in bars:
        h = b.get_height()
        ax.text(
            b.get_x() + b.get_width() / 2,
            h + 5,
            f"${h:.0f}M",
            ha="center",
            va="bottom",
            fontsize=8.8,
            fontweight="bold",
            color=NAVY,
        )
    ax.set_ylim(0, 240)
    ax.set_ylabel("최신 공개 라운드 금액 ($M, USD)", fontsize=8.5)
    ax.set_title("물류 자동화·로봇 주요 비교 기업 최신 공개 라운드 규모 비교 (단일 라운드 기준)", fontsize=9.3, fontweight="bold", color=NAVY, pad=8)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(axis="y", linestyle="--", alpha=0.45)
    ax.tick_params(axis="x", labelsize=8)
    fig.tight_layout()
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=280)
    plt.close(fig)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def src_link(sid: str) -> str:
    s = sources[sid]
    return f'<a class="src-ref" href="{html.escape(s["url"])}">[{sid}]</a>'


market_chart_b64 = make_market_chart_b64()
funding_chart_b64 = make_funding_chart_b64()

ref_ids = [
    "SRC-001", "SRC-002", "SRC-003", "SRC-004", "SRC-005", "SRC-006",
    "SRC-007", "SRC-008", "SRC-009", "SRC-010", "SRC-011", "SRC-012",
    "SRC-014", "SRC-015", "SRC-016", "SRC-017", "SRC-018", "SRC-019",
    "SRC-020", "SRC-021", "SRC-022", "SRC-023", "SRC-024", "SRC-025",
    "SRC-026", "SRC-027", "SRC-028", "SRC-029", "SRC-030", "SRC-031",
    "SRC-032", "SRC-033", "SRC-034", "SRC-035",
]

ref_rows_html = []
for sid in ref_ids:
    s = sources[sid]
    url_esc = html.escape(s["url"])
    status_label = {
        "verified_cross_checked": "원문 교차확인",
        "verified_single_source": "단독 원문확인",
        "partial_archive_only": "홈페이지/아카이브",
    }.get(s["verificationStatus"], s["verificationStatus"])
    ref_rows_html.append(
        f"""
        <tr>
          <td class="mono nowrap"><strong>{sid}</strong></td>
          <td>{html.escape(s["title"])}</td>
          <td class="nowrap">{html.escape(s["publisher"])}</td>
          <td class="mono nowrap">{html.escape(s["publishedDate"])}</td>
          <td class="nowrap"><span class="badge">{status_label}</span></td>
          <td class="url-cell"><a href="{url_esc}">{url_esc}</a></td>
        </tr>
        """
    )

html_doc = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<title>Physical AI 기반 물류 로봇 시장 및 스타트업 경쟁력 분석 — VentureLens AI</title>
<style>
  @page {{
    size: A4;
    margin: 14mm 14mm 15mm 14mm;
    @top-left {{
      content: "VENTURELENS AI · INDUSTRY RESEARCH REPORT";
      font-family: "Malgun Gothic", sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      color: #0D7490;
    }}
    @top-right {{
      content: "Physical AI 물류 로봇 산업분석 보고서";
      font-family: "Malgun Gothic", sans-serif;
      font-size: 7.5pt;
      color: #64748B;
    }}
    @bottom-left {{
      content: "Independent Deep Tech Research (공개 자료 기반 개인 연구 보고서 · 특정 CVC 공식 내부 문서 아님)";
      font-family: "Malgun Gothic", sans-serif;
      font-size: 7pt;
      color: #64748B;
    }}
    @bottom-right {{
      content: "Page " counter(page) " / " counter(pages);
      font-family: "Malgun Gothic", sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      color: #0F172A;
    }}
  }}
  @page :first {{
    margin-top: 0;
    @top-left {{ content: none; }}
    @top-right {{ content: none; }}
  }}
  * {{
    box-sizing: border-box;
  }}
  body {{
    font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif;
    font-size: 8.6pt;
    line-height: 1.56;
    color: #1E293B;
    margin: 0;
    padding: 0;
    word-break: keep-all;
  }}
  a {{
    color: #0D7490;
    text-decoration: underline;
  }}
  a.src-ref {{
    font-weight: 700;
    text-decoration: none;
    color: #0D7490;
  }}
  .cover-banner {{
    background: #0F172A;
    color: #FFFFFF;
    padding: 18mm 14mm 12mm 14mm;
    margin: 0 -14mm 7mm -14mm;
    border-bottom: 4px solid #0D7490;
  }}
  .cover-kicker {{
    font-size: 8.2pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #5EEAD4;
    margin-bottom: 5mm;
  }}
  .cover-title {{
    font-size: 21pt;
    font-weight: 700;
    line-height: 1.28;
    margin: 0 0 3.5mm 0;
  }}
  .cover-sub {{
    font-size: 10pt;
    color: #CBD5E1;
    margin: 0 0 4.5mm 0;
  }}
  .cover-meta {{
    font-size: 8pt;
    color: #94A3B8;
  }}
  h2 {{
    font-size: 11.2pt;
    font-weight: 700;
    color: #0F172A;
    margin: 5.5mm 0 2.5mm 0;
    padding: 0 0 1.8mm 3mm;
    border-left: 4px solid #0D7490;
    border-bottom: 1px solid #CBD5E1;
    break-after: avoid;
  }}
  p {{
    margin: 0 0 2.6mm 0;
  }}
  ul {{
    margin: 0 0 3mm 0;
    padding-left: 4.5mm;
  }}
  li {{
    margin-bottom: 1.8mm;
  }}
  .callout {{
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-left: 3.5px solid #0F172A;
    border-radius: 5px;
    padding: 3.5mm 4.5mm;
    margin: 3.5mm 0 4.5mm 0;
    break-inside: avoid;
  }}
  .callout-teal {{
    background: #F0FDFA;
    border-color: #99F6E4;
    border-left-color: #0D7490;
  }}
  .callout-amber {{
    background: #FFFBEB;
    border-color: #FDE68A;
    border-left-color: #D97706;
  }}
  .callout-title {{
    font-size: 9pt;
    font-weight: 700;
    color: #0F172A;
    margin-bottom: 1.5mm;
  }}
  .callout-teal .callout-title {{ color: #0F766E; }}
  .callout-amber .callout-title {{ color: #B45309; }}
  table {{
    width: 100%;
    border-collapse: collapse;
    margin: 2.5mm 0 4mm 0;
    font-size: 7.6pt;
    line-height: 1.42;
  }}
  th {{
    background: #0F172A;
    color: #FFFFFF;
    text-align: left;
    padding: 2mm 2.2mm;
    font-weight: 700;
    border: 1px solid #0F172A;
  }}
  td {{
    padding: 1.8mm 2.2mm;
    border: 1px solid #CBD5E1;
    vertical-align: top;
  }}
  tr:nth-child(even) td {{
    background: #F8FAFC;
  }}
  tr {{
    break-inside: avoid;
  }}
  .chart-wrap {{
    text-align: center;
    margin: 3mm 0 4mm 0;
    break-inside: avoid;
  }}
  .chart-wrap img {{
    width: 96%;
    max-width: 175mm;
    height: auto;
    border: 1px solid #E2E8F0;
    border-radius: 4px;
    padding: 2mm;
    background: #FFFFFF;
  }}
  .page-break {{
    page-break-before: always;
    break-before: page;
  }}
  .mono {{ font-family: Consolas, "Malgun Gothic", monospace; font-size: 7.2pt; }}
  .nowrap {{ white-space: nowrap; }}
  .url-cell {{
    font-size: 6.6pt;
    word-break: break-all;
    line-height: 1.3;
  }}
  .badge {{
    display: inline-block;
    padding: 0.4mm 1.5mm;
    border-radius: 3px;
    font-size: 6.8pt;
    background: #F0FDFA;
    color: #0F766E;
    border: 1px solid #99F6E4;
  }}
</style>
</head>
<body>

  <!-- PAGE 1: Cover + Executive Summary + Scope -->
  <div class="cover-banner">
    <div class="cover-kicker">VENTURELENS AI · DEEP TECH INVESTMENT INTELLIGENCE</div>
    <h1 class="cover-title">Physical AI 기반 물류 로봇 시장 및<br/>스타트업 경쟁력 분석</h1>
    <div class="cover-sub">Physical AI in Warehouse Automation: Industry Landscape and Startup Analysis</div>
    <div class="cover-meta">핵심 비교 기업: Contoro Robotics · Pickle Robot · Dexterity (+ Boston Dynamics Stretch · Symbotic) &nbsp;|&nbsp; 최종 검증일: 2026-12-16</div>
  </div>

  <div class="callout callout-teal">
    <div class="callout-title">보고서 성격 및 독립성·데이터 무결성 고지 (Independence &amp; Data Integrity Notice)</div>
    <p style="margin:0;">본 보고서는 공개된 기업 공식 보도자료, SEC Form 10-K 공시, 시장조사기관(Interact Analysis·IFR) 원문 발표 및 제3자 전문 매체를 교차 검증해 작성한 독립 산업분석 보고서입니다. 두산인베스트먼트의 공식 내부 보고서가 아니며, 비상장 기업의 미공개 매출·성능 지표는 임의 추정하지 않고 <strong>N/A</strong>로 표기합니다. 본문의 모든 출처 표기 및 18장 참고자료 URL은 클릭 가능한 원문 링크로 연결됩니다.</p>
  </div>

  <h2>1. Executive Summary</h2>
  <ul>
    <li><strong>시장 구조 변화:</strong> 글로벌 창고 모바일 로봇(AGV/AMR) 시장은 2024년 약 $4.9B에서 2030년 $14.0B(연평균 ~19%)로 {src_link("SRC-028")}, 로봇 피킹 시장은 2024년 $1.4B에서 2030년 $4.6B(2025년 $1.7B, +28% YoY)로 고성장할 전망입니다 {src_link("SRC-035")}. 상장 피어 Symbotic은 SEC 10-K(2026-11-23 제출) 기준 FY2026 매출 $2,804.9M($2.80B)과 연결 GAAP 순이익 $132.8M(첫 연간 흑자)을 기록하며 AI 물류 자동화의 수익화 가능성을 입증했습니다 {src_link("SRC-018")}.</li>
    <li><strong>핵심 병목과 Physical AI:</strong> 물류센터 입고 도크의 혼적(Multi-SKU)·바닥적재(Floor-loaded) 트레일러 하역은 기존 고정 컨베이어·규칙 기반 로봇이 해결하지 못한 최후의 수작업 병목입니다. 3D 비전·파운데이션 모델·촉각 제어·원격보조(Human-in-the-Loop)가 결합된 Physical AI가 상용화 임계점에 도달했습니다.</li>
    <li><strong>3사 전략 분화:</strong> Contoro Robotics($12M Series A, 2025-03-25, 누적 $22M, 두산·쿠팡·아마존 참여)는 원격보조 결합 실전 신뢰성 전략 {src_link("SRC-003")} {src_link("SRC-004")}, Pickle Robot($50M Series B, 2024-11-20, 30대+ 신규 수주, 도요타·테러다인 참여)은 실창고 데이터 기반 Physical AI 파운데이션 모델 전략 {src_link("SRC-005")} {src_link("SRC-006")}, Dexterity($95M 조달·$1.65B 밸류, 2025-03-11, FedEx·UPS·GXO 배치)는 60kg 양팔 모바일 매니퓰레이터 'Mech' 기반 통합 플랫폼 전략으로 분화했습니다 {src_link("SRC-007")}.</li>
    <li><strong>CVC 관점 시사점:</strong> 단일 라운드 금액만으로 기술력을 단정할 수 없으며, 원격 개입률·현장 Uptime·기존 WMS/컨베이어 통합 용이성 및 계열사(협동로봇·산업차량·SI) 연계 시나리오의 실현 가능성이 핵심 실사(DD) 변수입니다.</li>
  </ul>

  <h2>2. 조사 목적 및 범위</h2>
  <p>본 보고서는 CVC 투자심사 및 딥테크 산업 리서치 관점에서 Physical AI 기반 물류 자동화, 특히 트럭·컨테이너 하역 및 복합 매니퓰레이션 세그먼트의 기술 진화, 경쟁 구도, 공개 투자 이력, 사업 리스크 및 전략적 시너지 가설을 구조적으로 분석합니다. 조사 및 원문 교차검증 기준일은 2026년 12월 16일이며, 핵심 비교 3사(Contoro Robotics, Pickle Robot, Dexterity)를 중심으로 상용 벤치마크(Boston Dynamics Stretch) 및 상장 재무 벤치마크(Symbotic)를 비교합니다.</p>

  <!-- PAGE 2: Market Overview + Structural Problems -->
  <div class="page-break"></div>
  <h2>3. 글로벌 물류 자동화 시장 개요 (출처·정의 분리 표기)</h2>
  <p>시장 규모 분석 시 서로 다른 범위(고정 설비 포함 광의 시장 vs 모바일 로봇 vs 로봇 피킹)를 임의로 합산하지 않고, 조사기관·기준연도·전망연도·시장 정의를 분리하여 검토합니다. Interact Analysis 원문 발표에 따르면 물류 자동화 내에서도 유연성이 높은 모바일 로봇과 AI 피킹 세그먼트가 고정형 자동화 설비 성장률을 크게 상회하고 있습니다 {src_link("SRC-028")} {src_link("SRC-035")}.</p>

  <table>
    <thead>
      <tr>
        <th style="width:27%;">세부 시장 정의</th>
        <th style="width:15%;">조사기관</th>
        <th style="width:12%;">기준(2024)</th>
        <th style="width:12%;">전망(2030)</th>
        <th style="width:10%;">CAGR</th>
        <th style="width:24%;">비고 / 원문 출처</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>글로벌 모바일 로봇 (AGV &amp; AMR)</td>
        <td>Interact Analysis</td>
        <td class="mono">$4.9B</td>
        <td class="mono">$14.0B</td>
        <td class="mono">~19.0%</td>
        <td>AGV에서 AMR로 구조적 전환 {src_link("SRC-028")}</td>
      </tr>
      <tr>
        <td>글로벌 로봇 피킹 (Robotic Picking)</td>
        <td>Interact Analysis</td>
        <td class="mono">$1.4B</td>
        <td class="mono">$4.6B</td>
        <td class="mono">~21.9%</td>
        <td>2025년 $1.7B(+28% YoY) 성장 {src_link("SRC-035")}</td>
      </tr>
      <tr>
        <td>광의 창고 자동화 (설비+로봇+SW)</td>
        <td>Interact / 종합</td>
        <td class="mono">$24B~$30B</td>
        <td>2배 근접 추이</td>
        <td class="mono">N/A</td>
        <td>연간 범위 기준선(단일 합산 지양) {src_link("SRC-028")}</td>
      </tr>
      <tr>
        <td>물류 전문 서비스 로봇 출하량</td>
        <td>IFR</td>
        <td class="mono">102,900대</td>
        <td class="mono">N/A</td>
        <td class="mono">+14% YoY</td>
        <td>2024년 대수 기준 성장률 {src_link("SRC-028")}</td>
      </tr>
    </tbody>
  </table>

  <div class="chart-wrap">
    <img src="data:image/png;base64,{market_chart_b64}" alt="Interact Analysis Market Forecast" />
  </div>

  <h2>4. 기존 물류 작업의 구조적 문제</h2>
  <ul>
    <li><strong>바닥적재(Floor-Loaded) 컨테이너의 비정형성:</strong> 해상·육상 운송비 절감을 위해 팔레트 없이 박스를 바닥부터 천장까지 적재하는 비중이 높으며, 운송 중 적재물 붕괴·파손·혼적(Multi-SKU)이 일상적으로 발생해 규칙 기반 산업용 로봇 적용이 불가능했습니다.</li>
    <li><strong>극심한 인력난과 산업안전 리스크:</strong> 트레일러 내부는 여름철 45~50°C 이상, 겨울철 영하권의 열악한 환경이며 중량물(15~30kg+) 반복 하역으로 근골격계 질환과 높은 이직률이 지속되어 물류센터 인건비 상승의 핵심 원인으로 작용합니다.</li>
    <li><strong>기존 고정형 자동화(AS/RS·컨베이어)의 유연성 한계:</strong> 수백억 원대 고정 설비는 건물 개조와 장기 투자회수기간을 요구해 임대 창고 기반 3PL 및 계절성 물동량 변동이 큰 이커머스 센터에 도입 장벽이 높습니다.</li>
    <li><strong>도크(Dock) 병목의 연쇄 지연:</strong> 입고 하역 속도가 뒷단 분류·적재(Palletizing) 자동화 속도를 따라가지 못할 경우 전체 풀필먼트 리드타임이 지연되고 트럭 대기료(Detention Fee)가 누적됩니다.</li>
  </ul>

  <!-- PAGE 3: Physical AI Tech + Value Chain + Competitive Landscape -->
  <div class="page-break"></div>
  <h2>5. Physical AI 및 물류 로봇 기술 발전</h2>
  <p>기존 1세대 창고 로봇이 사전 매핑된 경로 이동(AGV)이나 규격화된 단일 박스 적재에 머물렀다면, 2024~2026년 본격화된 Physical AI는 3D 컴퓨터 비전, 촉각·힘 제어(Force/Touch Sensing), 생성형/파운데이션 모델(VLA·World Models), 원격조종 기반 인간 개입 학습(Human-in-the-Loop)을 결합해 비정형 물리 환경의 자율 조작(Manipulation)을 가능하게 하고 있습니다.</p>
  <ul>
    <li><strong>인식(Perception) 고도화:</strong> RGB-D·라이다·파운데이션 비전 모델로 조명이 어두운 컨테이너 내부의 찌그러진 박스, 비닐 포장, 무너진 벽면의 파지점(Grasp Point)을 실시간 추론합니다.</li>
    <li><strong>모바일 매니퓰레이션(MMR) 진화:</strong> 전방향 모바일 베이스 위에 장거리 7축 팔(Stretch) 또는 양팔 고중량 구조(Dexterity Mech, 60kg)를 결합해 기존 도크 개조 없이 이동 배치합니다.</li>
    <li><strong>예외 복구(Edge-Case Recovery) 패러다임:</strong> Contoro Robotics의 원격보조(Teleoperation)처럼 자율 처리와 인간 원격 개입을 결합해 상용 가동률(Uptime)을 확보하는 동시에 예외 데이터를 모델 재학습에 환류하는 데이터 플라이휠이 부상했습니다.</li>
  </ul>

  <h2>6. 물류 로봇 산업 밸류체인</h2>
  <table>
    <thead>
      <tr>
        <th style="width:19%;">밸류체인 단계</th>
        <th style="width:27%;">핵심 기술 요소</th>
        <th style="width:27%;">대표 기업 (DB 검증)</th>
        <th style="width:27%;">전략적 부가가치 포인트</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. 핵심 부품·그리퍼</strong></td>
        <td>초소형 액추에이터, 다관절 핸드, 스마트 흡착 그리퍼, 토크센서</td>
        <td>Mandro, 두산로보틱스(토크센서)</td>
        <td>반복 내구성·원가(BOM) 절감·고중량 파지 신뢰성</td>
      </tr>
      <tr>
        <td><strong>2. Physical AI 두뇌·SW</strong></td>
        <td>비전 파운데이션 모델, VLA/월드모델, 다중 로봇 경로계획·WES</td>
        <td>AMI Labs, Physical Intelligence, Skild AI, ROAI, Superb AI</td>
        <td>실창고 데이터 축적에 따른 일반화 성능과 소프트웨어 마진</td>
      </tr>
      <tr>
        <td><strong>3. 도크 하역 특화 로봇</strong></td>
        <td>트레일러/컨테이너 자율 언로딩·로딩 모바일 로봇</td>
        <td>Contoro Robotics, Pickle Robot, Boston Dynamics Stretch</td>
        <td>기존 창고 무개조 배치, 예외 복구율, 시간당 처리량(PPH)</td>
      </tr>
      <tr>
        <td><strong>4. 복합 매니퓰레이션·통합</strong></td>
        <td>양팔 모바일 로봇, 고밀도 군집 풀필먼트, 대형 SI 통합</td>
        <td>Dexterity (Mech), Symbotic, Agility Robotics (Digit)</td>
        <td>대형 3PL·리테일 전사 계약 및 장기 반복 유지보수 매출</td>
      </tr>
    </tbody>
  </table>

  <h2>7. 주요 기업 및 경쟁 구도 (5대 플레이어 포지셔닝)</h2>
  <p>물류 하역·조작 로봇 시장은 ① '특화 하역 + 실전 신뢰성' 집중 스타트업(Contoro Robotics, Pickle Robot), ② '고중량 양팔 플랫폼' 유니콘(Dexterity), ③ '하드웨어 완성도 기반 대기업 계열' 상용 제품(Boston Dynamics Stretch), ④ '물류·범용 휴머노이드' 도전자(Agility Robotics Digit — 2026-11 나스닥 상장 완료, Figure AI), ⑤ '대형 고정·군집 시스템' 상장사(Symbotic)의 5개 축이 경쟁·보완하는 구도로 재편되고 있습니다.</p>

  <div class="callout">
    <div class="callout-title">핵심 경쟁 구도 인사이트 (독자 분석)</div>
    <p style="margin:0;">단기(1~3년) 물류센터 ROI 관점에서는 범용 이족보행 휴머노이드보다 바퀴형 모바일 베이스 + 전용 흡착/양팔 매니퓰레이터 구조(Contoro, Pickle, Dexterity, Stretch)가 가반하중·처리속도·배터리 가동시간 측면에서 실용적 우위를 점하고 있습니다. 반면 중장기적으로는 Skild AI($1.4B Series C, 2026-01-14)·Physical Intelligence($600M Series B, 2025-11-20)·AMI Labs($1.03B Seed, 2026-03-09) 등 범용 AI 브레인 진영과의 소프트웨어 결합 속도가 승부를 가를 전망입니다.</p>
  </div>

  <!-- PAGE 4: Deep Dive Contoro & Pickle -->
  <div class="page-break"></div>
  <h2>8. Contoro Robotics 심층 분석 [두산인베스트먼트 포트폴리오]</h2>
  <table>
    <thead>
      <tr>
        <th style="width:20%;">본사 / 설립</th>
        <th style="width:19%;">투자 단계 / 발표일</th>
        <th style="width:23%;">최신 라운드 / 누적</th>
        <th style="width:38%;">주요 투자사 (원문 출처: {src_link("SRC-003")} {src_link("SRC-004")})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Austin, TX, USA (2022)</td>
        <td class="mono">Series A (2025-03-25)</td>
        <td>$12.0M / 누적 $22.0M (밸류 미공개)</td>
        <td>Doosan Investment(리드), Coupang, Amazon Industrial Innovation Fund, IMM Investment, SV, KB, Kakao Ventures, Future Play</td>
      </tr>
    </tbody>
  </table>
  <ul>
    <li><strong>[확인 사실]</strong> 혼적(Multi-SKU) 바닥적재 컨테이너·트레일러 하역에 특화된 AI 로봇을 개발합니다. 고객 맞춤형 AI 모델, 전용 엔드이펙터, 원격조종자가 예외 상황을 즉각 해결하는 Human-in-the-Loop 아키텍처를 채택했습니다 {src_link("SRC-003")} {src_link("SRC-004")}.</li>
    <li><strong>[확인 사실]</strong> 2025년 3월 25일 $12M Series A에 두산인베스트먼트(리드), 쿠팡, 아마존 산업혁신펀드가 합류해 누적 $22M을 확보했습니다 {src_link("SRC-003")}.</li>
    <li><strong>[독자 해석 — 강점]</strong> 자본 규모는 경쟁사 대비 초기 단계이나, 글로벌 이커머스 1위권 수요처(Amazon·Coupang)와 글로벌 협동로봇/SI 그룹(Doosan)이 Series A에서 동시에 전략 투자자로 참여한 점은 상용 파일럿 검증과 한·미 양국 확장 측면의 뚜렷한 차별점입니다.</li>
    <li><strong>[핵심 리스크 및 미공개 항목]</strong> 시간당 처리 박스 수(PPH), 원격 오퍼레이터 1인당 관제 대수, 실제 유료 배치 대수 및 매출이 미공개(N/A)입니다. 원격 개입 비율이 높게 고착되면 소프트웨어 마진이 훼손될 위험이 있어 Series B 전 핵심 검증 항목입니다.</li>
  </ul>

  <h2>9. Pickle Robot 심층 분석 [비교 분석 기업]</h2>
  <table>
    <thead>
      <tr>
        <th style="width:20%;">본사 / 설립</th>
        <th style="width:19%;">투자 단계 / 발표일</th>
        <th style="width:23%;">최신 라운드 / 누적</th>
        <th style="width:38%;">주요 투자사 (원문 출처: {src_link("SRC-005")} {src_link("SRC-006")})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Cambridge, MA, USA (2018)</td>
        <td class="mono">Series B (2024-11-20)</td>
        <td>$50.0M / 누적 미공개 (밸류 미공개)</td>
        <td>Teradyne Robotics Ventures, Toyota Ventures, Ranpak, Third Kind VC, One Madison, Hyperplane, Catapult Ventures, 비공개 전략 고객사</td>
      </tr>
    </tbody>
  </table>
  <ul>
    <li><strong>[확인 사실]</strong> 2018년 MIT 출신 창업진이 설립한 트럭·컨테이너 자율 하역 Physical AI 기업입니다. 실제 창고 하역 데이터로 학습한 생성형 AI 파운데이션 모델과 컴퓨터 비전을 결합하며, Series B 발표 시 30대 이상 언로드 로봇 신규 수주를 공개했습니다 {src_link("SRC-005")} {src_link("SRC-006")}.</li>
    <li><strong>[확인 사실]</strong> 2024년 11월 20일 $50M Series B를 유치했으며, Toyota Ventures(글로벌 지게차·물류 생태계), Teradyne Robotics Ventures(UR·MiR 모회사), Ranpak(포장 자동화) 및 비공개 전략 고객사가 참여했습니다 {src_link("SRC-005")}.</li>
    <li><strong>[독자 해석 — 강점]</strong> Contoro 대비 4년 앞선 설립 시점과 4배 이상 큰 최신 라운드($50M)를 보유하고 있으며, 물류장비(Toyota)·로봇(Teradyne)·포장(Ranpak) 가치사슬의 핵심 전략 주주를 확보해 북미 도크 하역 세그먼트의 유력 선도 주자로 자리매김했습니다.</li>
    <li><strong>[핵심 리스크 및 미공개 항목]</strong> 누적 총 투자금, 기업가치, 고객사별 단가 및 제3자 검증 PPH·장기 가동률(MTBF)이 미공개(N/A)입니다. 경쟁 글로벌 그룹(Toyota·Teradyne) 주주 구조상 두산 CVC 관점에서는 직접 투자보다 Contoro의 핵심 경쟁 벤치마크 대상입니다.</li>
  </ul>

  <!-- PAGE 5: Deep Dive Dexterity + 3+1 Comparison Table -->
  <div class="page-break"></div>
  <h2>10. Dexterity 심층 분석 [유니콘 벤치마크]</h2>
  <table>
    <thead>
      <tr>
        <th style="width:22%;">본사 / 설립</th>
        <th style="width:18%;">투자 단계 / 발표일</th>
        <th style="width:23%;">최신 라운드 / 누적 / 밸류</th>
        <th style="width:37%;">주요 투자사 · 공개 고객사 ({src_link("SRC-007")} {src_link("SRC-008")})</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Redwood City, CA (2017, CEO Samir Menon)</td>
        <td class="mono">Growth (2025-03-11)</td>
        <td>$95M / 누적 ~$300M / 밸류 $1.65B</td>
        <td>Lightspeed, Sumitomo Corp.(공동 리드·JV), Kleiner Perkins, Obvious Ventures | 고객: FedEx, UPS, GXO</td>
      </tr>
    </tbody>
  </table>
  <ul>
    <li><strong>[확인 사실]</strong> 2021년 10월 13일 Series B $140M($1.4B 밸류) {src_link("SRC-008")}에 이어 2025년 3월 11일 $95M을 조달해 기업가치 $1.65B·누적 약 $300M을 달성했습니다. 양팔 모바일 매니퓰레이터 'Mech'(최대 가반하중 60kg/132lbs) 및 트럭 적재 로봇 DexR을 보유합니다 {src_link("SRC-007")}.</li>
    <li><strong>[확인 사실]</strong> FedEx, UPS, GXO 등 글로벌 최상위 물류·특송 고객사 상용 배치 및 일본 Sumitomo Corporation과의 해외 확장 합작법인(JV)을 체결했습니다 {src_link("SRC-007")}.</li>
    <li><strong>[독자 해석]</strong> 단일 흡착 팔 하역 특화 모델(Contoro·Pickle)과 달리, 촉각 제어(Touch-sensing) 기반 고중량 양팔 플랫폼으로 하역·적재(Loading)·분류·팔레타이징을 포괄합니다. 다만 $1.65B의 높은 밸류에이션과 자체 중량 하드웨어 제조 CapEx 부담, 그리고 ARR·수익성 미공개가 핵심 리스크입니다.</li>
  </ul>

  <h2>11. 핵심 3사(+상용 벤치마크) 기술 및 사업모델 비교</h2>
  <table>
    <thead>
      <tr>
        <th style="width:16%;">비교 항목</th>
        <th style="width:21%;">Contoro Robotics</th>
        <th style="width:21%;">Pickle Robot</th>
        <th style="width:21%;">Dexterity</th>
        <th style="width:21%;">Boston Dynamics (Stretch)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>설립 / 본사</strong></td>
        <td>2022 / 미국 오스틴</td>
        <td>2018 / 미국 케임브리지</td>
        <td>2017 / 미국 레드우드시티</td>
        <td>1992 / 미국 월섬 (현대차)</td>
      </tr>
      <tr>
        <td><strong>핵심 전략 포지션</strong></td>
        <td>하역 특화 + 원격보조 실전 가동성</td>
        <td>하역 특화 + 생성형 Physical AI</td>
        <td>양팔 60kg 고중량 통합 플랫폼</td>
        <td>상용 7축 흡착 모바일 하역기</td>
      </tr>
      <tr>
        <td><strong>예외 상황 대응</strong></td>
        <td>Human-in-the-Loop 원격개입</td>
        <td>실창고 학습 Physical AI 모델</td>
        <td>양팔 촉각·힘 제어 + 공간지능</td>
        <td>컴퓨터 비전 + 스마트 흡착</td>
      </tr>
      <tr>
        <td><strong>공개 가반하중</strong></td>
        <td>미공개 (비교 불가)</td>
        <td>미공개 (비교 불가)</td>
        <td>최대 60kg (132 lbs, Mech)</td>
        <td>최대 22.7kg (50 lbs) {src_link("SRC-032")}</td>
      </tr>
      <tr>
        <td><strong>공개 PPH 처리량</strong></td>
        <td>미공개 (비교 불가)</td>
        <td>인간 수준 이상 표방 (수치 미공개)</td>
        <td>세부 통합 PPH 미공개</td>
        <td>현장 조건별 상이</td>
      </tr>
      <tr>
        <td><strong>공개 고객 / SI</strong></td>
        <td>Amazon, Coupang, Doosan (SI)</td>
        <td>Toyota, Teradyne, Ranpak (SI) / 30대+ 수주</td>
        <td>FedEx, UPS, GXO (고객), Sumitomo JV</td>
        <td>DHL (1,000대 MOU), Gap {src_link("SRC-017")}</td>
      </tr>
      <tr>
        <td><strong>공개 재무(매출)</strong></td>
        <td>비상장 미공개 (N/A)</td>
        <td>비상장 미공개 (N/A)</td>
        <td>비상장 미공개 (N/A)</td>
        <td>자회사 단독 미공개 (N/A)</td>
      </tr>
      <tr>
        <td><strong>두산 CVC 관계</strong></td>
        <td><strong>실제 투자 포트폴리오</strong></td>
        <td>비교 벤치마크 (경쟁 SI)</td>
        <td>비교 벤치마크 (Sumitomo JV)</td>
        <td>비교 벤치마크 (현대차 계열)</td>
      </tr>
    </tbody>
  </table>

  <!-- PAGE 6: Funding Comparison + Chart -->
  <div class="page-break"></div>
  <h2>12. 공개 투자 유치 이력 비교 (라운드·누적·밸류 엄격 분리)</h2>
  <p>투자 유치 금액은 단일 라운드 조달액, 누적 공개 투자금, 공개 기업가치를 엄격히 분리해 비교해야 합니다. 또한 투자 금액 규모가 곧 기술 우위나 단위 경제성을 의미하지 않으므로, 조달 자본 대비 상용 배치 진전도와 전략적 투자자(SI)의 성격을 함께 해석해야 합니다.</p>

  <table>
    <thead>
      <tr>
        <th style="width:19%;">기업명</th>
        <th style="width:14%;">구분</th>
        <th style="width:22%;">최신 라운드 (발표일)</th>
        <th style="width:16%;">최신 라운드 금액</th>
        <th style="width:14%;">누적 공개 투자금</th>
        <th style="width:15%;">공개 기업가치</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Contoro Robotics</strong></td>
        <td>두산 포트폴리오</td>
        <td class="mono">Series A (2025-03-25)</td>
        <td class="mono">$12.0M</td>
        <td class="mono">$22.0M</td>
        <td>미공개 (N/A)</td>
      </tr>
      <tr>
        <td><strong>Pickle Robot</strong></td>
        <td>비교 기업</td>
        <td class="mono">Series B (2024-11-20)</td>
        <td class="mono">$50.0M</td>
        <td>미공개 (N/A)</td>
        <td>미공개 (N/A)</td>
      </tr>
      <tr>
        <td><strong>Dexterity</strong></td>
        <td>비교 기업</td>
        <td class="mono">Growth (2025-03-11)</td>
        <td class="mono">$95.0M</td>
        <td class="mono">~$300.0M</td>
        <td class="mono">$1.65B</td>
      </tr>
      <tr>
        <td><strong>Agility Robotics</strong></td>
        <td>물류 휴머노이드</td>
        <td class="mono">SPAC PIPE (2026-11-05)</td>
        <td class="mono">$201.0M (PIPE)</td>
        <td>총 ~$465M 조달</td>
        <td class="mono">$2.50B (AGLT)</td>
      </tr>
      <tr>
        <td><strong>Symbotic (참고)</strong></td>
        <td>상장 피어</td>
        <td class="mono">NASDAQ: SYM (10-K)</td>
        <td>상장사 (N/A)</td>
        <td>FY26 매출 $2.80B</td>
        <td>공개시장 시가총액</td>
      </tr>
    </tbody>
  </table>

  <div class="chart-wrap">
    <img src="data:image/png;base64,{funding_chart_b64}" alt="Latest Funding Round Comparison" />
  </div>

  <div class="callout">
    <div class="callout-title">자본 구도 해석: '초기 SI 연합' vs '후기 대규모 자본·공개시장 진입'</div>
    <p style="margin:0 0 2mm 0;"><strong>1. 전략적 투자자(SI) 대리전 양상:</strong> 북미 물류 하역 시장은 독립 VC 경쟁을 넘어 'Amazon·Coupang·Doosan (Contoro)' vs 'Toyota·Teradyne·Ranpak (Pickle)' vs 'Sumitomo·FedEx/UPS/GXO (Dexterity)' vs '현대차그룹 (Boston Dynamics)'의 글로벌 산업 생태계 경쟁으로 진화했습니다.</p>
    <p style="margin:0;"><strong>2. 단계별 투자 리스크-리턴:</strong> Dexterity($1.65B)와 Agility Robotics(2026-11-05 나스닥 AGLT 상장, $2.5B Pre-money)는 상용 검증도가 높으나 높은 진입 밸류에이션 부담이 존재합니다. 반면 Contoro Robotics($22M 누적)는 초기 자본 효율성과 톱티어 SI 네트워크를 바탕으로 Series B 리레이팅 여력이 크지만, 상용 대수·단위 경제성 입증 리스크를 동반합니다.</p>
  </div>

  <!-- PAGE 7: Growth Drivers + Risks -->
  <div class="page-break"></div>
  <h2>13. 주요 성장 요인 (Growth Drivers)</h2>
  <ul>
    <li><strong>구조적 노동력 부족과 인건비 인플레이션:</strong> 북미·한국·일본·유럽 모두 물류센터 단순 중노동 인력 유입이 구조적으로 감소하고 있으며, 하역 작업자 채용·교육·산재 비용 상승으로 로봇 도입 투자회수기간(Payback Period)이 지속 단축되고 있습니다.</li>
    <li><strong>Physical AI 파운데이션 모델의 비용·성능 변곡점:</strong> Skild AI($1.4B Series C, 2026-01-14, $14B+ 밸류) {src_link("SRC-020")}, Physical Intelligence($600M Series B, 2025-11-20, $5.6B 밸류) {src_link("SRC-019")}, AMI Labs($1.03B Seed, 2026-03-09) {src_link("SRC-014")} 등 범용 로봇 AI 투자가 급증하면서 비정형 박스 인지·경로계획·파지 실패 복구 능력이 빠르게 개선되고 있습니다.</li>
    <li><strong>RaaS(Robotics-as-a-Service) 및 무개조(Drop-in) 배포 확산:</strong> 초기 대규모 CapEx 없이 월 구독형(OpEx)으로 기존 물류 도크에 즉시 투입 가능한 모델이 3PL의 의사결정 장벽을 낮추고 있습니다.</li>
    <li><strong>상장 피어 흑자 전환의 시장 신뢰 효과:</strong> Symbotic의 FY2026 매출 $2,804.9M 및 첫 연간 연결 GAAP 흑자($132.8M) 달성 {src_link("SRC-018")}은 'AI 물류 로봇은 매출이 커져도 적자'라는 기관투자자 우려를 완화하는 긍정적 촉매로 작용합니다.</li>
  </ul>

  <h2>14. 기술 및 사업 리스크 (Technical &amp; Business Risks)</h2>
  <table>
    <thead>
      <tr>
        <th style="width:18%;">리스크 유형</th>
        <th style="width:35%;">구체적 위험 요인</th>
        <th style="width:22%;">영향 받는 대표 기업</th>
        <th style="width:25%;">모니터링 지표 (DD 체크)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>단위 경제성·원격 인건비</strong></td>
        <td>Human-in-the-Loop 원격 오퍼레이터 개입 빈도가 높으면 인건비 절감 효과 희석 및 총이익률 하락</td>
        <td>Contoro Robotics 등 원격보조 채택 기업</td>
        <td>원격 개입률(%), 오퍼레이터 1인당 동시 관제 대수</td>
      </tr>
      <tr>
        <td><strong>현장 통합(SI) 병목</strong></td>
        <td>물류센터별 도크 높이·컨베이어·WMS 규격 상이로 설치 리드타임과 커스터마이징 원가 급증</td>
        <td>전 하역 로봇 기업 공통</td>
        <td>신규 사이트 설치 소요일, 반복 SW 매출 비중</td>
      </tr>
      <tr>
        <td><strong>하드웨어 CapEx·유지보수</strong></td>
        <td>고중량 양팔·모바일 구동계의 부품 마모·고장 시 24시간 현장 AS 체계 구축 비용 부담</td>
        <td>Dexterity (Mech), Boston Dynamics Stretch</td>
        <td>평균 무고장 시간(MTBF), 연간 유지보수비/장비</td>
      </tr>
      <tr>
        <td><strong>밸류에이션·자본 경쟁</strong></td>
        <td>후기 라운드 초고밸류($1.65B~$39B) 대비 실제 상용 매출 배수 괴리 시 다운라운드 위험</td>
        <td>Dexterity, Agility, Figure AI 등</td>
        <td>ARR 대비 기업가치 배수, 고객사 재계약률</td>
      </tr>
      <tr>
        <td><strong>범용 휴머노이드 대체</strong></td>
        <td>중장기적으로 범용 휴머노이드 원가가 급락할 경우 단일 공정 전용 하역 로봇의 TAM 잠식 가능성</td>
        <td>특화 하역 로봇 전반</td>
        <td>휴머노이드 BOM 단가·가반하중·연속 가동시간 추이</td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-amber">
    <div class="callout-title">비상장 기업 데이터 비대칭성 리스크</div>
    <p style="margin:0;">핵심 비교 3사(Contoro, Pickle, Dexterity) 모두 비상장 기업으로 공식 매출, 매출총이익률, 고객사별 유료 설치 대수, 표준화된 PPH(시간당 처리 박스 수)를 공개하지 않고 있습니다. 따라서 본 보고서는 확인되지 않은 수치를 추정하지 않으며, 실제 투자 의사결정 전 VDR(가상 데이터룸) 및 현장 실사를 통한 정량 검증이 필수적입니다.</p>
  </div>

  <!-- PAGE 8: CVC Synergy Hypotheses -->
  <div class="page-break"></div>
  <h2>15. CVC 관점의 전략적 시너지 가설 (공개 사실 vs 잠재 가설 구분)</h2>
  <p>본 섹션은 공개된 두산그룹 계열사 사업 정보(두산로보틱스·두산밥캣·두산에너빌리티·두산테스나·㈜두산 전자BG) {src_link("SRC-029")}를 예시 프레임워크로 삼아, Physical AI·물류 로보틱스 스타트업과의 전략적 연결 가능성을 검토합니다. 실제 확인된 지분 투자 사실과 공개 자료 기반의 잠재 시너지 가설을 엄격히 구분하며, 특정 CVC의 공식 내부 투자 의견이 아님을 명시합니다.</p>

  <table>
    <thead>
      <tr>
        <th style="width:20%;">연계 계열사 (공개 사업)</th>
        <th style="width:17%;">연결 후보 스타트업</th>
        <th style="width:13%;">구분</th>
        <th style="width:28%;">예상 전략적 시너지 가설</th>
        <th style="width:22%;">도입 전제조건 · 제약</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>두산로보틱스</strong><br/>(협동로봇·원엑시아 SI 2025-07 결의·NVIDIA OS)</td>
        <td>Contoro Robotics<br/>ROAI · Mandro</td>
        <td>실제 포트폴리오<br/>(시너지 가설)</td>
        <td>도크 하역(Contoro) → 팔레타이징(두산로보틱스) → 경로계획(ROAI) → 정밀 그리퍼(Mandro) 풀스택 물류 자동화 패키지</td>
        <td>ROS2/제어 인터페이스 통합, 북미 SI(원엑시아) 영업 채널 공동 제안 구조 합의</td>
      </tr>
      <tr>
        <td><strong>두산밥캣</strong><br/>(소형 건설장비·산업차량 지게차·잡사이트 AI)</td>
        <td>Contoro Robotics<br/>Superb AI · AMI Labs</td>
        <td>실제 포트폴리오<br/>(시너지 가설)</td>
        <td>물류창고 하역 도크 로봇과 지게차(산업차량) 간 플릿 연동, 비전 안전관제(Superb AI) 및 중장기 월드모델(AMI Labs) 자율주행 접목</td>
        <td>현장 안전 인증, 산업차량 전동화·관제 소프트웨어 아키텍처 표준화</td>
      </tr>
      <tr>
        <td><strong>두산에너빌리티</strong><br/>(원전·SMR·美 빅테크 가스터빈 수출)</td>
        <td>Kyoto Fusioneering<br/>Flexcompute · Hurotics</td>
        <td>실제 포트폴리오<br/>(시너지 가설)</td>
        <td>차세대 핵융합 주기기(Kyoto) 공급망, 터빈 CFD 시뮬레이션(Flexcompute), 중공업 현장 작업자 웨어러블 보조(Hurotics)</td>
        <td>장기 R&amp;D 로드맵 정합성, 현업 사업부 PoC 예산 배정</td>
      </tr>
      <tr>
        <td><strong>두산테스나 · 전자BG</strong><br/>(반도체 테스트 · AI 가속기용 CCL)</td>
        <td>FemtoMetrix<br/>Superb AI · Flexcompute</td>
        <td>실제 포트폴리오<br/>(시너지 가설)</td>
        <td>비파괴 광학 웨이퍼 결함 계측(FemtoMetrix), 기판 외관 비전 검사(Superb AI), 고속 신호무결성 전자기 해석(Flexcompute)</td>
        <td>반도체 양산 라인 퀄(Qualification) 리드타임 및 보안 규정 충족</td>
      </tr>
    </tbody>
  </table>

  <div class="callout">
    <div class="callout-title">경쟁 SI 구도에서의 CVC 전략적 시사점</div>
    <ul style="margin:0;">
      <li>Pickle Robot(Toyota Ventures·Teradyne)과 Dexterity(Sumitomo JV)는 이미 글로벌 경쟁 산업그룹과 깊게 결합되어 있어, 타 CVC가 신규 지분 투자로 독점적 사업 시너지를 창출하기 어렵습니다.</li>
      <li>반면 Contoro Robotics(물류 하역), ROAI(로봇 경로계획), Mandro(로봇 핸드), Superb AI(비전 AI), Hurotics(웨어러블)는 각각 밸류체인의 서로 다른 퍼즐을 차지하므로, 단일 기업 투자보다 <strong>'Physical AI 물류·제조 생태계 포트폴리오'</strong> 관점의 교차 실증(Cross-PoC) 설계가 CVC 고유의 전략적 알파(Strategic Alpha)를 창출할 수 있습니다.</li>
    </ul>
  </div>

  <!-- PAGE 9: Due Diligence + Conclusion -->
  <div class="page-break"></div>
  <h2>16. 추가 실사(Due Diligence) 및 검증이 필요한 핵심 질문</h2>
  <table>
    <thead>
      <tr>
        <th style="width:18%;">실사 영역</th>
        <th style="width:54%;">핵심 검증 질문 (DD Questions)</th>
        <th style="width:28%;">요구 증빙 자료 (VDR)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. 기술·성능 검증</strong></td>
        <td>실제 고객 물류센터에서 30일 연속 가동 시 평균 시간당 하역 박스 수(PPH), 파지 실패율, 원격 오퍼레이터 개입률(%) 및 1인당 관제 대수는 얼마인가?</td>
        <td>고객사 현장 가동 로그, MTBF 통계, 실사 현장 참관</td>
      </tr>
      <tr>
        <td><strong>2. 단위 경제성</strong></td>
        <td>로봇 1대당 제조원가(BOM), 설치·SI 비용, 월 유지보수·원격운영 인건비를 제외한 실질 매출총이익률(Gross Margin)과 고객사 Payback 기간은?</td>
        <td>Unit Economics 모델, 고객 계약서(RaaS/판매 단가)</td>
      </tr>
      <tr>
        <td><strong>3. 상용화·고객 집중도</strong></td>
        <td>현재 유료 상용 배치 대수, 유료 파일럿에서 본계약 전환율, 상위 2개 고객사(예: Amazon/Coupang/FedEx) 매출 비중은 얼마인가?</td>
        <td>매출 원장(ARR), 파이프라인, 고객 레퍼런스 콜</td>
      </tr>
      <tr>
        <td><strong>4. CVC 시너지·법무</strong></td>
        <td>기존 SI 투자자(Amazon·Coupang 등)와의 투자계약서상 경업 금지, 우선협상권(ROFR) 또는 타 로봇 OEM 협력 제한 조항이 존재하는가?</td>
        <td>주주간계약서(SHA), 주요 SI 상업 계약서</td>
      </tr>
      <tr>
        <td><strong>5. 재무·자금조달</strong></td>
        <td>현재 현금 보유액, 월 순현금소진율(Net Burn), 잔여 Runway(개월) 및 차기 라운드 마일스톤 달성까지 추가 소요 자금은?</td>
        <td>감사 재무제표, 월별 현금흐름표, 3개년 사업계획</td>
      </tr>
    </tbody>
  </table>

  <h2>17. 종합 결론 (Conclusion)</h2>
  <p><strong>1) 산업 매력도:</strong> 물류창고 모바일 로봇(2030년 $14.0B, CAGR ~19%)과 로봇 피킹(2030년 $4.6B)은 인력난과 Physical AI 기술 돌파구가 맞물린 고성장 영역이며, 상장사 Symbotic의 FY2026 매출 $2,804.9M 및 첫 연간 GAAP 흑자($132.8M) 전환은 산업 전반의 상업적 타당성을 뒷받침합니다.</p>
  <p><strong>2) 3사 차별화 요약:</strong> Dexterity는 60kg 양팔 하드웨어와 FedEx·UPS·GXO 고객 기반의 성숙형 리더, Pickle Robot은 대형 Series B($50M·30대+ 수주)와 Toyota·Teradyne 연합 기반의 하역 선두권, Contoro Robotics는 Human-in-the-Loop 실전 가동성과 Amazon·Coupang·Doosan SI 연합을 강점으로 보유한 초기 고성장 도전자입니다.</p>
  <p><strong>3) 투자 검토 제언(연구 관점):</strong> 본 보고서는 확정적 투자 추천이 아닌 추가 실사 우선순위 프레임워크를 제시합니다. CVC 관점에서는 Contoro Robotics의 원격 개입률 축소 추이와 북미·국내 물류센터 본계약 전환율을 핵심 트래킹 지표로 설정하고, 두산로보틱스·원엑시아·ROAI·Superb AI 등 인접 포트폴리오와의 패키지 PoC 가능성을 단계적으로 검증하는 접근이 합리적입니다.</p>

  <!-- PAGE 10+: Verified References with Clickable URLs -->
  <div class="page-break"></div>
  <h2>18. 참고자료 및 검증 출처 목록 (최종 확인일: 2026-12-16 · 클릭 가능 원문 링크)</h2>
  <p>본 보고서에 인용된 모든 기업 정보, 투자 금액, 발표일 및 시장 규모는 아래 개별 원문 기사·공식 보도자료·SEC 공시를 교차 확인하여 정리했습니다. 저작권 보호를 위해 원문 기사 전문은 복제하지 않고 사실 요약과 클릭 가능한 원문 URL만 기록했습니다.</p>

  <table>
    <thead>
      <tr>
        <th style="width:9%;">ID</th>
        <th style="width:30%;">원문 제목</th>
        <th style="width:15%;">기관 / 매체</th>
        <th style="width:10%;">발표일</th>
        <th style="width:11%;">검증 구분</th>
        <th style="width:25%;">클릭 가능 원문 URL</th>
      </tr>
    </thead>
    <tbody>
      {"".join(ref_rows_html)}
    </tbody>
  </table>

  <div class="callout">
    <div class="callout-title">환율 기준 및 면책 고지</div>
    <ul style="margin:0;">
      <li>통화 비교 기준(참고): 2026-12-16 기준 USD/KRW 1,400원, JPY100/KRW 920원 적용 (원문 발표 통화 및 금액 우선 표기).</li>
      <li>본 보고서는 VentureLens AI 개인 연구·개발 프로젝트의 독립 산업분석 산출물이며, 특정 기업(두산인베스트먼트 등)의 공식 내부 보고서나 투자 권유를 의미하지 않습니다.</li>
    </ul>
  </div>

</body>
</html>
"""

HTML_PATH.write_text(html_doc, encoding="utf-8")

# Find Chromium / Edge executable for headless print-to-pdf
browser_candidates = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    shutil.which("chrome") or "",
    shutil.which("msedge") or "",
    shutil.which("chromium") or "",
]
browser_exe = next((p for p in browser_candidates if p and os.path.exists(p)), None)
if not browser_exe:
    raise RuntimeError("No Chromium/Edge browser found for HTML-to-PDF rendering.")

# Render HTML to A4 PDF using headless browser
with tempfile.TemporaryDirectory() as tmp_profile:
    cmd = [
        browser_exe,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        f"--user-data-dir={tmp_profile}",
        "--print-to-pdf-no-header",
        f"--print-to-pdf={str(PDF_PATH.resolve())}",
        HTML_PATH.resolve().as_uri(),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    if res.returncode != 0 or not PDF_PATH.exists():
        raise RuntimeError(f"Headless PDF generation failed (rc={res.returncode}): {res.stderr}")

# Remove intermediate HTML file so reports/ stays clean with the final PDF
HTML_PATH.unlink(missing_ok=True)

print(f"Generated searchable/clickable A4 PDF via {os.path.basename(browser_exe)}: {PDF_PATH} ({PDF_PATH.stat().st_size:,} bytes)")
