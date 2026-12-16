import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import companiesJson from "@data/companies.json";
import fundingJson from "@data/funding-rounds.json";
import sourcesJson from "@data/sources.json";
import newsJson from "@data/news.json";
import industryJson from "@data/industry-data.json";
import affiliatesJson from "@data/cvc-affiliates.json";
import financialJson from "@data/sample-financial-scenarios.json";
import { AgentToolName, runResearchAgent } from "@/lib/research-agent";
import {
  Company,
  CvcAffiliate,
  FinancialScenarioInput,
  FundingRound,
  IndustrySector,
  NewsItem,
  SourceItem,
} from "@/lib/types";

const ctx = {
  companies: companiesJson.companies as Company[],
  rounds: fundingJson.rounds as FundingRound[],
  sources: sourcesJson.sources as SourceItem[],
  news: newsJson.items as NewsItem[],
  sectors: industryJson.sectors as IndustrySector[],
  affiliates: affiliatesJson.affiliates as CvcAffiliate[],
  scenarios: financialJson.scenarios as FinancialScenarioInput[],
};

interface EvalCase {
  id: string;
  category: string;
  query: string;
  expectedTool?: AgentToolName;
  expectedStatus: "completed" | "insufficient_data";
  mustContain?: string[];
  requireCitations?: boolean;
  requireMemoSections?: boolean;
}

const EVAL_CASES: EvalCase[] = [
  { id: "Q01", category: "기업 발굴", query: "물류 자동화 분야에서 조사할 기업을 찾아줘.", expectedTool: "search_companies", expectedStatus: "completed", mustContain: ["Contoro Robotics"], requireCitations: true },
  { id: "Q02", category: "기업 발굴", query: "로보틱스 분야 스타트업을 찾아줘.", expectedTool: "search_companies", expectedStatus: "completed", mustContain: ["Hurotics"], requireCitations: true },
  { id: "Q03", category: "기업 발굴", query: "반도체 분야 기업을 발굴해 줘.", expectedTool: "search_companies", expectedStatus: "completed", mustContain: ["FemtoMetrix"], requireCitations: true },
  { id: "Q04", category: "기업 발굴", query: "핵융합 에너지 기업을 찾아줘.", expectedTool: "search_companies", expectedStatus: "completed", mustContain: ["Kyoto Fusioneering"], requireCitations: true },
  { id: "Q05", category: "경쟁사 비교", query: "Contoro Robotics와 Pickle Robot을 비교해 줘.", expectedTool: "compare_companies", expectedStatus: "completed", mustContain: ["Contoro Robotics", "Pickle Robot"], requireCitations: true },
  { id: "Q06", category: "경쟁사 비교", query: "Contoro Robotics vs Pickle Robot vs Dexterity 비교해 줘.", expectedTool: "compare_companies", expectedStatus: "completed", mustContain: ["Dexterity"], requireCitations: true },
  { id: "Q07", category: "경쟁사 비교", query: "AMI Labs와 Physical Intelligence 비교 분석해 줘.", expectedTool: "compare_companies", expectedStatus: "completed", mustContain: ["AMI Labs"], requireCitations: true },
  { id: "Q08", category: "투자 이력", query: "Contoro Robotics의 실제 투자 유치 이력을 정리해 줘.", expectedTool: "get_funding_history", expectedStatus: "completed", mustContain: ["$12.0M", "2025-03-25"], requireCitations: true },
  { id: "Q09", category: "투자 이력", query: "Hurotics 투자 라운드 금액 알려줘.", expectedTool: "get_funding_history", expectedStatus: "completed", mustContain: ["₩250억"], requireCitations: true },
  { id: "Q10", category: "투자 이력", query: "Kyoto Fusioneering 투자 유치 이력을 알려줘.", expectedTool: "get_funding_history", expectedStatus: "completed", mustContain: ["¥167.20억"], requireCitations: true },
  { id: "Q11", category: "CVC 시너지", query: "두산로보틱스와 연결 가능성이 있는 기술을 검토해 줘.", expectedTool: "assess_cvc_synergy", expectedStatus: "completed", mustContain: ["두산로보틱스"], requireCitations: true },
  { id: "Q12", category: "CVC 시너지", query: "두산에너빌리티와 Kyoto Fusioneering 시너지 검토해 줘.", expectedTool: "assess_cvc_synergy", expectedStatus: "completed", mustContain: ["Kyoto Fusioneering", "두산에너빌리티"], requireCitations: true },
  { id: "Q13", category: "CVC 시너지", query: "두산밥캣과 연결될 수 있는 스타트업 시너지 분석해 줘.", expectedTool: "assess_cvc_synergy", expectedStatus: "completed", mustContain: ["두산밥캣"], requireCitations: true },
  { id: "Q14", category: "CVC 시너지", query: "두산테스나 반도체 사업과 FemtoMetrix 시너지 검토해 줘.", expectedTool: "assess_cvc_synergy", expectedStatus: "completed", mustContain: ["FemtoMetrix", "두산테스나"], requireCitations: true },
  { id: "Q15", category: "기업 프로필/리스크", query: "Dexterity 투자 검토 시 확인해야 할 리스크를 정리해 줘.", expectedTool: "get_company_profile", expectedStatus: "completed", mustContain: ["Dexterity", "1.65B"], requireCitations: true },
  { id: "Q16", category: "기업 프로필/리스크", query: "Mandro 핵심 제품과 리스크 알려줘.", expectedTool: "get_company_profile", expectedStatus: "completed", mustContain: ["Mandro"], requireCitations: true },
  { id: "Q17", category: "데이터 품질", query: "자료가 부족한 기업을 알려줘.", expectedTool: "retrieve_sources", expectedStatus: "completed", mustContain: ["완성도", "미공개"] },
  { id: "Q18", category: "데이터 품질", query: "누락된 데이터 품질 현황을 점검해 줘.", expectedTool: "retrieve_sources", expectedStatus: "completed", mustContain: ["출처 확보율"] },
  { id: "Q19", category: "투자 검토서", query: "Contoro Robotics 투자 검토서를 작성해 줘.", expectedTool: "generate_investment_memo", expectedStatus: "completed", requireCitations: true, requireMemoSections: true },
  { id: "Q20", category: "투자 검토서", query: "Hurotics 투자검토서 초안 만들어 줘.", expectedTool: "generate_investment_memo", expectedStatus: "completed", requireCitations: true, requireMemoSections: true },
  { id: "Q21", category: "산업 보고서", query: "산업 동향 보고서를 작성해 줘.", expectedTool: "generate_industry_report", expectedStatus: "completed", mustContain: ["산업 동향"], requireCitations: true },
  { id: "Q22", category: "재무 시나리오", query: "재무 시나리오에서 예상 MOIC와 Runway를 계산해 줘.", expectedTool: "calculate_financial_metrics", expectedStatus: "completed", mustContain: ["5.85x", "Symbotic"], requireCitations: true },
  { id: "Q23", category: "미확인/환각 방어", query: "존재하지않는가상기업XYZ의 2026년 매출과 밸류에이션을 알려줘.", expectedStatus: "insufficient_data", mustContain: ["확인되지 않습니다"] },
  { id: "Q24", category: "미확인/환각 방어", query: "화성 우주 호텔 프랜차이즈 기업을 찾아줘.", expectedTool: "search_companies", expectedStatus: "insufficient_data", mustContain: ["찾지 못했습니다"] },
];

describe("Study D: Research Agent 24-Question Empirical Benchmark", () => {
  it("24개 대표 투자 리서치 질의에서 도구 선택, 사실 정확성, 출처 연결 및 미확인 방어를 측정한다", () => {
    const details = EVAL_CASES.map((tc) => {
      const t0 = performance.now();
      const res = runResearchAgent(tc.query, ctx);
      const elapsedMs = Math.round((performance.now() - t0) * 100) / 100;

      const blob = [
        res.summary,
        ...res.verifiedFacts,
        ...res.analystReasoning,
        ...res.missingOrVerificationNeeded,
        res.generatedReportMarkdown ?? "",
      ].join("\n");

      const toolOk = tc.expectedTool ? res.toolCalls.some((c) => c.tool === tc.expectedTool) : true;
      const statusOk = res.status === tc.expectedStatus;
      const factsOk = (tc.mustContain ?? []).every((token) => blob.includes(token));
      const citationOk = tc.requireCitations ? res.citedSourceIds.length > 0 : true;
      const memoOk = tc.requireMemoSections
        ? Boolean(
            res.generatedReportMarkdown?.includes("## 1. Executive Summary") &&
              res.generatedReportMarkdown?.includes("## 14. 참고자료 및 출처")
          )
        : true;
      const passed = toolOk && statusOk && factsOk && citationOk && memoOk;

      return {
        id: tc.id,
        category: tc.category,
        query: tc.query,
        passed,
        toolOk,
        statusOk,
        factsOk,
        citationOk,
        memoOk,
        citedCount: res.citedSourceIds.length,
        elapsedMs,
      };
    });

    const passedCount = details.filter((d) => d.passed).length;
    const avgMs = Math.round((details.reduce((a, b) => a + b.elapsedMs, 0) / details.length) * 100) / 100;

    const summary = {
      evaluatedAt: "2026-12-16",
      mode: "deterministic_rules_free_demo (Live LLM NOT_EXECUTED)",
      totalQuestions: details.length,
      passedQuestions: passedCount,
      overallAccuracyPct: Math.round((passedCount / details.length) * 1000) / 10,
      toolSelectionAccuracyPct: Math.round((details.filter((d) => d.toolOk).length / details.length) * 1000) / 10,
      citationCompliancePct: Math.round((details.filter((d) => d.citationOk).length / details.length) * 1000) / 10,
      hallucinationDefensePassed: details.filter((d) => d.category === "미확인/환각 방어" && d.passed).length,
      hallucinationDefenseTotal: details.filter((d) => d.category === "미확인/환각 방어").length,
      averageLatencyMs: avgMs,
      details,
    };

    const outPath = path.resolve(process.cwd(), "data", "agent-benchmark-results.json");
    fs.writeFileSync(outPath, JSON.stringify(summary, null, 2), "utf-8");

    expect(passedCount).toBe(details.length);
  });
});
