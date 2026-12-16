import {
  Company,
  CvcAffiliate,
  FinancialScenarioInput,
  FundingRound,
  IndustrySector,
  NewsItem,
  SourceItem,
} from "./types";
import { analyzeCvcSynergy } from "./cvc-synergy";
import { calculateDataQuality } from "./data-quality";
import { DEFAULT_WEIGHTS, evaluateCompany } from "./evaluation";
import { calculateFinancialMetrics } from "./financials";
import { formatOriginalCurrency, formatUsdMillions } from "./format";
import { generateDynamicReport, generateInvestmentMemo } from "./memo-report-generator";

export type AgentToolName =
  | "search_companies"
  | "get_company_profile"
  | "compare_companies"
  | "analyze_industry"
  | "get_funding_history"
  | "assess_cvc_synergy"
  | "evaluate_company"
  | "calculate_financial_metrics"
  | "retrieve_sources"
  | "generate_investment_memo"
  | "generate_industry_report";

export interface AgentToolCallLog {
  tool: AgentToolName;
  input: Record<string, unknown>;
  outputSummary: string;
  durationMs: number;
}

export interface AgentResponse {
  query: string;
  mode: "deterministic_rules_free_demo";
  status: "completed" | "insufficient_data";
  summary: string;
  verifiedFacts: string[];
  analystReasoning: string[];
  missingOrVerificationNeeded: string[];
  toolCalls: AgentToolCallLog[];
  citedSourceIds: string[];
  generatedReportMarkdown?: string;
}

export interface AgentContextData {
  companies: Company[];
  rounds: FundingRound[];
  sources: SourceItem[];
  news: NewsItem[];
  sectors: IndustrySector[];
  affiliates: CvcAffiliate[];
  scenarios: FinancialScenarioInput[];
}

function findMentionedCompanies(query: string, companies: Company[]): Company[] {
  const q = query.toLowerCase();
  return companies.filter(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.name.toLowerCase().split(" ")[0]) && c.name.toLowerCase().split(" ")[0].length >= 4 ||
      q.includes(c.nameKr.toLowerCase())
  );
}

function findMentionedAffiliate(query: string, affiliates: CvcAffiliate[]): CvcAffiliate | null {
  const q = query.toLowerCase();
  return (
    affiliates.find(
      (a) =>
        q.includes(a.name.toLowerCase()) ||
        q.includes(a.nameEn.toLowerCase()) ||
        (q.includes("전자bg") && a.name.includes("전자BG")) ||
        (q.includes("두산로보틱스") && a.id === "aff-robotics") ||
        (q.includes("밥캣") && a.id === "aff-bobcat") ||
        (q.includes("에너빌리티") && a.id === "aff-enerbility") ||
        (q.includes("테스나") && a.id === "aff-tesna")
    ) ?? null
  );
}

/**
 * 11종 결정론적 도구를 호출하여 실제 데이터베이스 기반으로만 답변하는 CVC 리서치 에이전트.
 * 확인되지 않은 기업·재무·수치를 임의로 생성하지 않고 데이터 범위 한계를 명시합니다.
 */
export function runResearchAgent(
  query: string,
  ctx: AgentContextData
): AgentResponse {
  const q = query.trim();
  const ql = q.toLowerCase();
  const toolCalls: AgentToolCallLog[] = [];
  const cited = new Set<string>();
  const verifiedFacts: string[] = [];
  const analystReasoning: string[] = [];
  const missing: string[] = [];
  let generatedReportMarkdown: string | undefined;

  const timed = <T>(tool: AgentToolName, input: Record<string, unknown>, fn: () => { res: T; summary: string }): T => {
    const t0 = performance.now();
    const { res, summary } = fn();
    toolCalls.push({
      tool,
      input,
      outputSummary: summary,
      durationMs: Math.round((performance.now() - t0) * 100) / 100,
    });
    return res;
  };

  const mentionedCompanies = findMentionedCompanies(q, ctx.companies);
  const mentionedAffiliate = findMentionedAffiliate(q, ctx.affiliates);

  // 1. 자료 부족 / 데이터 품질 질의
  if (ql.includes("부족") || ql.includes("누락") || ql.includes("품질") || ql.includes("미공개")) {
    const dq = timed("retrieve_sources", { scope: "data_quality_audit" }, () => {
      const res = calculateDataQuality(ctx.companies, ctx.rounds, ctx.sources);
      return { res, summary: `기업 ${res.totalCompanies}개, 완성도 ${res.coreFieldCompletenessPct}%, 출처 확보율 ${res.sourceCoveragePct}%` };
    });
    const weakest = [...dq.companyMissingSummary]
      .sort((a, b) => b.missingCount - a.missingCount)
      .slice(0, 5);
    verifiedFacts.push(
      `전체 ${dq.totalCompanies}개 기업 중 출처 확보율은 ${dq.sourceCoveragePct}%, 핵심 10개 항목 평균 완성도는 ${dq.coreFieldCompletenessPct}%입니다.`,
      `누락 항목이 가장 많은 상위 5개 기업: ${weakest.map((w) => `${w.companyName}(완성도 ${w.completenessPct}%, 누락: ${w.missingFields.join("/")})`).join(" | ")}`
    );
    analystReasoning.push(
      "대부분의 비상장 스타트업은 공개 매출과 기업가치가 미공개(N/A) 상태이므로, 투자 검토 평가 모델에서도 해당 항목을 임의 점수로 채우지 않고 근거 확보율과 분리해 해석해야 합니다."
    );
    missing.push("비상장 스타트업의 실제 매출·ARR·현금보유액은 실사(DD) 단계에서 데이터룸(VDR)을 통해 직접 확인해야 합니다.");
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `데이터 품질 감사 결과, 전체 ${dq.totalCompanies}개 기업의 핵심 항목 평균 완성도는 ${dq.coreFieldCompletenessPct}%이며, 비상장 재무·밸류에이션 항목 중심으로 보완이 필요합니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 2. 투자 검토서 / 보고서 생성 질의
  if (ql.includes("투자 검토서") || ql.includes("투자검토서") || ql.includes("memo") || ql.includes("보고서")) {
    if (mentionedCompanies.length > 0) {
      const target = mentionedCompanies[0];
      const memo = timed("generate_investment_memo", { companyId: target.id }, () => {
        const r = generateInvestmentMemo(target, ctx.companies, ctx.rounds, ctx.sources, ctx.affiliates);
        return { res: r, summary: `${target.name} 14섹션 투자 검토서 생성 완료 (출처 ${r.sourceIds.length}건)` };
      });
      memo.sourceIds.forEach((id) => cited.add(id));
      generatedReportMarkdown = memo.markdown;
      verifiedFacts.push(
        `${target.name}(${target.sector})의 실제 공개 데이터와 출처 ${memo.sourceIds.length}건을 기반으로 14개 섹션 투자 검토서 초안을 생성했습니다.`,
        `최신 투자: ${target.fundingStage} ${formatOriginalCurrency(target.latestRoundAmount, target.latestRoundCurrency)} (${target.latestFundingDate ?? "일자 미공개"}).`
      );
      analystReasoning.push(
        "미공개 재무 및 고객 계약 정보는 임의로 추정하지 않고 '추가 실사 질문' 섹션에 분리 수록했습니다."
      );
      missing.push(...target.missingInfo);
      return {
        query: q,
        mode: "deterministic_rules_free_demo",
        status: "completed",
        summary: `${target.name}의 14섹션 투자 검토서 초안을 생성했습니다. 아래 근거 및 마크다운 초안을 확인하거나 Investment Memo 메뉴에서 HTML/PDF로 저장할 수 있습니다.`,
        verifiedFacts,
        analystReasoning,
        missingOrVerificationNeeded: missing,
        toolCalls,
        citedSourceIds: Array.from(cited),
        generatedReportMarkdown,
      };
    }

    const indRep = timed("generate_industry_report", { sector: "산업 자동화" }, () => {
      const r = generateDynamicReport({
        type: "industry_trend",
        companies: ctx.companies,
        rounds: ctx.rounds,
        sources: ctx.sources,
        news: ctx.news,
        sectors: ctx.sectors,
        affiliates: ctx.affiliates,
        targetSectorName: "산업 자동화",
      });
      return { res: r, summary: `${r.title} 동적 생성 완료` };
    });
    indRep.sourceIds.forEach((id) => cited.add(id));
    generatedReportMarkdown = indRep.markdown;
    verifiedFacts.push(`${indRep.title}를 현재 데이터베이스 기준으로 동적 생성했습니다.`);
    analystReasoning.push("특정 기업명이 명시되지 않아 핵심 연구 섹터인 '산업 자동화' 동향 보고서를 생성했습니다.");
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `${indRep.title}를 동적 생성했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: ["특정 기업 투자 검토서가 필요하면 기업명(예: Contoro Robotics)을 함께 지정해 주세요."],
      toolCalls,
      citedSourceIds: Array.from(cited),
      generatedReportMarkdown,
    };
  }

  // 3. 경쟁사 비교 질의
  if (ql.includes("비교") || ql.includes("vs") || mentionedCompanies.length >= 2) {
    const targets =
      mentionedCompanies.length >= 2
        ? mentionedCompanies.slice(0, 3)
        : ctx.companies.filter((c) => ["cmp-contoro", "cmp-pickle", "cmp-dexterity"].includes(c.id));
    timed("compare_companies", { companyIds: targets.map((t) => t.id) }, () => ({
      res: targets,
      summary: `${targets.map((t) => t.name).join(" vs ")} 동일 항목 비교 완료`,
    }));
    for (const t of targets) {
      t.sourceIds.forEach((id) => cited.add(id));
      const ev = evaluateCompany(t, DEFAULT_WEIGHTS);
      verifiedFacts.push(
        `[${t.name}] ${t.fundingStage} · 최신 라운드 ${formatOriginalCurrency(t.latestRoundAmount, t.latestRoundCurrency)} · 공개 기업가치 ${formatUsdMillions(t.disclosedValuationUsdM)} · 연구 프레임워크 가중점수 ${ev.weightedScoreObserved ?? "N/A"}/5.0 (근거 확보율 ${ev.evidenceCoveragePct}%)`
      );
    }
    analystReasoning.push(
      "투자 금액 규모만으로 기술력이나 성장성을 단정할 수 없으며, 상용 고객 레퍼런스·하드웨어 가반하중·예외복구 아키텍처(Human-in-the-Loop vs 완전 자율) 및 CVC 전략적 시너지를 함께 비교해야 합니다."
    );
    missing.push("비교 대상 비상장 기업들의 동일 기준 시간당 처리량(PPH) 및 매출 지표는 공식 미공개 상태로 비교 불가(N/A)입니다.");
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `${targets.map((t) => t.name).join(", ")} ${targets.length}개사를 공개 기술·투자·상용화·연구 평가 기준으로 비교했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 4. CVC 시너지 / 계열사 연계 질의
  if (mentionedAffiliate || ql.includes("시너지") || ql.includes("두산") || ql.includes("연결") || ql.includes("계열사")) {
    const aff = mentionedAffiliate ?? ctx.affiliates[0];
    const candidates = mentionedCompanies.length > 0 ? mentionedCompanies : ctx.companies;
    const assessments = timed(
      "assess_cvc_synergy",
      { affiliateId: aff.id, candidateCount: candidates.length },
      () => {
        const res = candidates
          .map((c) => analyzeCvcSynergy(c, aff))
          .filter((a) => a.technicalFitLevel === "높음 (High)" || mentionedCompanies.length > 0)
          .slice(0, 5);
        return { res, summary: `${aff.name} 기준 시너지 가설 ${res.length}건 도출` };
      }
    );
    for (const a of assessments) {
      a.sourceIds.forEach((id) => cited.add(id));
      verifiedFacts.push(
        `[${a.companyName} × ${a.affiliateName}] ${a.relationshipStatus} | 기술 적합도: ${a.technicalFitLevel}, 사업 적합도: ${a.businessFitLevel} | 유형: ${a.synergyTypes.join(", ")}`
      );
    }
    analystReasoning.push(
      `${aff.name}의 공개 사업(${aff.pillar})과 기술 키워드·공정 접점이 높은 기업을 우선 선별했습니다. 이는 공개 자료 기반 잠재 시너지 가설이며 실제 계약·내부 투자 의견을 의미하지 않습니다.`
    );
    missing.push("실제 계열사 사업부(BU)의 PoC 예산, 설비 인터페이스 호환성 및 경업 제한 여부는 추가 실사가 필요합니다.");
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `${aff.name}과(와) 기술적·사업적 연결 가능성이 높은 ${assessments.length}개 기업에 대한 CVC 시너지 가설을 정리했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 5. 투자 이력 / 펀딩 질의 (단, 리스크/프로필 질의는 7번으로 라우팅)
  if (
    !ql.includes("리스크") &&
    !ql.includes("위험") &&
    (ql.includes("투자") || ql.includes("라운드") || ql.includes("funding")) &&
    mentionedCompanies.length > 0
  ) {
    const target = mentionedCompanies[0];
    const compRounds = timed("get_funding_history", { companyId: target.id }, () => {
      const r = ctx.rounds.filter((x) => x.companyId === target.id);
      return { res: r, summary: `${target.name} 공개 라운드 ${r.length}건 조회` };
    });
    target.sourceIds.forEach((id) => cited.add(id));
    verifiedFacts.push(
      `${target.name}: 최신 단계 ${target.fundingStage}, 최신 라운드 ${formatOriginalCurrency(target.latestRoundAmount, target.latestRoundCurrency)} (${target.latestFundingDate ?? "일자 미공개"}), 누적 공개 투자금 ${formatOriginalCurrency(target.totalDisclosedFunding, target.totalFundingCurrency)}, 공개 기업가치 ${formatUsdMillions(target.disclosedValuationUsdM)}.`
    );
    for (const r of compRounds) {
      verifiedFacts.push(
        `  · [${r.announcedDate}] ${r.stage}: ${formatOriginalCurrency(r.amount, r.currency)} (참고 환산 ${formatUsdMillions(r.amountUsdM)}) — 투자사: ${r.investors.join(", ")}`
      );
    }
    analystReasoning.push("단일 라운드 금액, 누적 공개 투자금, 기업가치를 엄격히 구분해 중복 집계 없이 정리했습니다.");
    missing.push(...target.missingInfo);
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `${target.name}의 검증된 공개 투자 유치 이력(${compRounds.length}개 라운드)을 정리했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 6. 재무 시나리오 질의
  if (ql.includes("재무") || ql.includes("runway") || ql.includes("moic") || ql.includes("irr") || ql.includes("손익분기")) {
    const base = ctx.scenarios[0];
    const calc = timed("calculate_financial_metrics", { scenarioId: base.id, isHypothetical: true }, () => {
      const r = calculateFinancialMetrics(base);
      return { res: r, summary: `기준 시나리오(가상 가정) MOIC ${r.moic}x, IRR ${r.irrPct}%, Runway ${r.runwayMonths}개월` };
    });
    verifiedFacts.push(
      `[실제 공개 상장 피어] Symbotic (NASDAQ: SYM) FY2025 매출 $2.25B(+25.7%), FY2026 매출 $2.80B 및 첫 연간 GAAP 흑자 달성 [SRC-018].`,
      `[시뮬레이션 가정 — ${base.name}] 매출 성장률 ${calc.revenueGrowthPct}%, 매출총이익률 ${calc.grossMarginPct}%, Runway ${calc.runwayStatus}, 예상 MOIC ${calc.moic}x, IRR ${calc.irrPct}%.`
    );
    cited.add("SRC-018");
    analystReasoning.push("비상장 스타트업의 실제 재무제표는 미공개이므로 상장 피어 공시 실적과 별도의 가정 기반 Scenario Mode 계산 결과를 명확히 분리해 제시합니다.");
    missing.push("실제 투자 검토 대상 기업의 감사 재무제표 및 월별 현금흐름표는 VDR 실사를 통해 확보해야 합니다.");
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `공개 상장사 벤치마크(Symbotic)와 기준 시뮬레이션(Scenario Mode) 정량 계산 결과를 분리 제시했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 7. 특정 기업 프로필 / 리스크 / 평가 질의
  if (mentionedCompanies.length === 1) {
    const target = mentionedCompanies[0];
    timed("get_company_profile", { companyId: target.id }, () => ({
      res: target,
      summary: `${target.name} 프로필·리스크·출처 ${target.sourceIds.length}건 조회`,
    }));
    const ev = timed("evaluate_company", { companyId: target.id }, () => {
      const r = evaluateCompany(target, DEFAULT_WEIGHTS);
      return { res: r, summary: `가중점수 ${r.weightedScoreObserved ?? "N/A"}/5.0 (근거 확보율 ${r.evidenceCoveragePct}%)` };
    });
    target.sourceIds.forEach((id) => cited.add(id));
    verifiedFacts.push(
      `${target.name}(${target.nameKr}) | ${target.hq} | ${target.sector} (${target.subSector})`,
      `핵심 제품: ${target.coreProduct}`,
      `주요 리스크: ${target.keyRisks.join(" / ")}`,
      `연구 프레임워크 점수: ${ev.weightedScoreObserved ?? "N/A"}/5.00 (근거 확보율 ${ev.evidenceCoveragePct}%, ${ev.completionStatus})`
    );
    analystReasoning.push(target.cvcSynergyNotes);
    missing.push(...target.missingInfo);
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `${target.name}의 공개 프로필, 핵심 리스크 및 연구 평가 요약을 조회했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: missing,
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 8. 산업/키워드 기업 발굴 검색
  const matchedSector = ctx.sectors.find(
    (s) =>
      ql.includes(s.name.toLowerCase()) ||
      (ql.includes("물류") && s.id === "sec-industrial-auto") ||
      (ql.includes("로봇") && s.id === "sec-robotics") ||
      (ql.includes("physical") && s.id === "sec-physical-ai") ||
      (ql.includes("반도체") && s.id === "sec-semiconductor") ||
      (ql.includes("에너지") && s.id === "sec-energy") ||
      (ql.includes("핵융합") && s.id === "sec-energy")
  );

  if (matchedSector || ql.includes("찾아") || ql.includes("발굴") || ql.includes("기업")) {
    const found = timed("search_companies", { query: q, sector: matchedSector?.name ?? "ALL" }, () => {
      const tokens = ql.split(/\s+/).filter((t) => t.length >= 2);
      const list = ctx.companies.filter((c) => {
        if (matchedSector && c.sector === matchedSector.name) return true;
        const blob = `${c.name} ${c.nameKr} ${c.sector} ${c.subSector} ${c.coreProduct} ${c.techTags.join(" ")}`.toLowerCase();
        return tokens.some((t) => blob.includes(t));
      });
      return { res: list, summary: `${list.length}개 관련 기업 검색 완료` };
    });

    if (matchedSector) {
      timed("analyze_industry", { sectorId: matchedSector.id }, () => ({
        res: matchedSector,
        summary: `${matchedSector.name} 밸류체인 ${matchedSector.valueChain.length}단계 및 시장 규모 ${matchedSector.marketSizes.length}건 조회`,
      }));
      matchedSector.marketSizes.forEach((m) => cited.add(m.sourceId));
    }

    if (found.length === 0) {
      return {
        query: q,
        mode: "deterministic_rules_free_demo",
        status: "insufficient_data",
        summary: `현재 데이터베이스(${ctx.companies.length}개 기업)에서 요청하신 조건과 일치하는 기업을 찾지 못했습니다(확인되지 않습니다). 확인되지 않은 기업을 임의로 생성하지 않습니다.`,
        verifiedFacts: [`현재 등록된 분석 대상은 5개 딥테크 분야 ${ctx.companies.length}개 실제 기업입니다.`],
        analystReasoning: ["신규 기업을 추가하려면 Deal Sourcing 메뉴에서 CSV/Excel 업로드 또는 직접 등록 기능을 이용해 주세요."],
        missingOrVerificationNeeded: ["질의에 포함된 미등록 기업·키워드에 대한 외부 공개 자료 추가 수집 필요"],
        toolCalls,
        citedSourceIds: [],
      };
    }

    found.slice(0, 8).forEach((c) => {
      c.sourceIds.forEach((id) => cited.add(id));
      verifiedFacts.push(
        `[${c.name}] (${c.relationshipType === "doosan_portfolio" ? "두산 포트폴리오" : "비교 기업"}) ${c.subSector} · ${c.fundingStage} ${formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency)}`
      );
    });
    analystReasoning.push(
      matchedSector
        ? `${matchedSector.name} 섹터는 '${matchedSector.commercializationStage}' 단계에 있으며, 실제 투자 포트폴리오와 글로벌 비교 기업을 구분해 검토해야 합니다.`
        : "검색된 기업들은 공개 자료로 검증된 실제 딥테크 기업이며, 세부 비교는 Competitor Analysis 메뉴에서 수행할 수 있습니다."
    );
    return {
      query: q,
      mode: "deterministic_rules_free_demo",
      status: "completed",
      summary: `데이터베이스에서 관련 기업 ${found.length}개사를 탐색했습니다.`,
      verifiedFacts,
      analystReasoning,
      missingOrVerificationNeeded: ["실시간 외부 웹 크롤링이 아닌 검증 완료 로컬 DB 기반 탐색 결과입니다."],
      toolCalls,
      citedSourceIds: Array.from(cited),
    };
  }

  // 9. 미확인 / 범위 외 질의 정직 처리
  return {
    query: q,
    mode: "deterministic_rules_free_demo",
    status: "insufficient_data",
    summary: "질의하신 대상 기업이나 지표가 현재 검증된 데이터베이스에서 확인되지 않습니다. 근거 없는 정보를 임의로 생성하지 않습니다.",
    verifiedFacts: [
      `현재 확인 가능한 데이터 범위: 5개 딥테크 분야 ${ctx.companies.length}개 실제 기업, ${ctx.rounds.length}개 투자 라운드, ${ctx.sources.length}개 출처.`,
    ],
    analystReasoning: [
      "등록된 기업명(예: Contoro Robotics, Pickle Robot, Dexterity, Mandro, Hurotics, ROAI, Superb AI, AMI Labs, Kyoto Fusioneering) 또는 산업/계열사 키워드로 질문하시면 근거 출처와 함께 분석해 드립니다.",
    ],
    missingOrVerificationNeeded: ["외부 미등록 기업에 대한 신규 리서치 및 공식 출처 등록 필요"],
    toolCalls,
    citedSourceIds: [],
  };
}
