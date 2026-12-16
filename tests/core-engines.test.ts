import { describe, expect, it } from "vitest";
import companiesJson from "@data/companies.json";
import fundingJson from "@data/funding-rounds.json";
import sourcesJson from "@data/sources.json";
import affiliatesJson from "@data/cvc-affiliates.json";
import financialJson from "@data/sample-financial-scenarios.json";
import {
  DEFAULT_WEIGHTS,
  evaluateCompany,
  runWeightSensitivityAnalysis,
  validateWeights,
} from "@/lib/evaluation";
import { calculateFinancialMetrics } from "@/lib/financials";
import {
  calculateDataQuality,
  companiesToCsv,
  companiesToXlsxArrayBuffer,
  parseUploadedCompaniesFile,
} from "@/lib/data-quality";
import { analyzeCvcSynergy } from "@/lib/cvc-synergy";
import { generateDynamicReport, generateInvestmentMemo } from "@/lib/memo-report-generator";
import { Company, CvcAffiliate, FinancialScenarioInput, FundingRound, SourceItem } from "@/lib/types";

const companies = companiesJson.companies as Company[];
const rounds = fundingJson.rounds as FundingRound[];
const sources = sourcesJson.sources as SourceItem[];
const affiliates = affiliatesJson.affiliates as CvcAffiliate[];
const scenarios = financialJson.scenarios as FinancialScenarioInput[];

describe("VentureLens AI Core Engines & Integrity Tests", () => {
  it("1. 실제 기업 데이터베이스 22개사 · 포트폴리오 9개사 · 출처 확보율 100% · 중복/수치충돌 0건을 검증한다", () => {
    expect(companies.length).toBe(22);
    expect(companies.filter((c) => c.relationshipType === "doosan_portfolio").length).toBe(9);
    const dq = calculateDataQuality(companies, rounds, sources);
    expect(dq.sourceCoveragePct).toBe(100);
    expect(dq.duplicateCompanyCount).toBe(0);
    expect(dq.duplicateRoundCount).toBe(0);
    expect(dq.numericConflictCount).toBe(0);
  });

  it("2. 투자 검토 평가 모델은 가중치 합계 100%를 검증하고 N/A 항목에 임의 점수를 부여하지 않는다", () => {
    expect(validateWeights(DEFAULT_WEIGHTS).valid).toBe(true);
    expect(validateWeights({ ...DEFAULT_WEIGHTS, cvcSynergy: 30 }).valid).toBe(false);

    const contoro = companies.find((c) => c.id === "cmp-contoro")!;
    const res = evaluateCompany(contoro, DEFAULT_WEIGHTS);
    expect(res.missingCriteria).toContain("financialHealth");
    expect(res.scoredCount).toBe(5);
    expect(res.evidenceCoveragePct).toBe(83.3);
    // (4*25 + 5*20 + 3*20 + 5*20 + 4*5) / 90 = 380 / 90 = 4.22
    expect(res.weightedScoreObserved).toBe(4.22);

    const sens = runWeightSensitivityAnalysis(companies);
    expect(sens.length).toBe(4);
    expect(sens[0].rankings.length).toBe(22);
  });

  it("3. 재무 분석 엔진은 Base/Bull/Bear 계산식과 0 나눗셈·흑자 무소진·잘못된 변동비 예외를 정확히 처리한다", () => {
    const base = calculateFinancialMetrics(scenarios[0]);
    expect(base.valid).toBe(true);
    expect(base.revenueGrowthPct).toBe(100);
    expect(base.grossMarginPct).toBe(55);
    expect(base.runwayMonths).toBe(72);
    expect(base.breakEvenRevenue).toBe(10000000);
    expect(base.moic).toBe(5.85);
    expect(base.irrPct).toBe(42.37);

    const zeroPrior = calculateFinancialMetrics({ ...scenarios[0], priorRevenue: 0 });
    expect(zeroPrior.revenueGrowthPct).toBeNull();
    expect(zeroPrior.warnings.length).toBeGreaterThan(0);

    const profitable = calculateFinancialMetrics({
      ...scenarios[0],
      monthlyGrossBurn: 400000,
      monthlyCashInflow: 500000,
    });
    expect(profitable.runwayMonths).toBeNull();
    expect(profitable.runwayStatus).toContain("흑자");

    const invalidVc = calculateFinancialMetrics({ ...scenarios[0], variableCostRatio: 1.0 });
    expect(invalidVc.valid).toBe(false);
    expect(invalidVc.breakEvenRevenue).toBeNull();
  });

  it("4. CVC 전략적 시너지 분석은 실제 포트폴리오와 비교 기업(잠재 가설)을 명확히 구분한다", () => {
    const contoro = companies.find((c) => c.id === "cmp-contoro")!;
    const pickle = companies.find((c) => c.id === "cmp-pickle")!;
    const robotics = affiliates.find((a) => a.id === "aff-robotics")!;

    const s1 = analyzeCvcSynergy(contoro, robotics);
    const s2 = analyzeCvcSynergy(pickle, robotics);

    expect(s1.relationshipStatus).toContain("실제 지분 투자 확인");
    expect(s1.technicalFitLevel).toBe("높음 (High)");
    expect(s2.relationshipStatus).toContain("잠재 시너지 가설");
    expect(s2.businessFitLevel).toBe("제한적 (Low)");
  });

  it("5. CSV 및 Excel(.xlsx) 내보내기·업로드·중복 검사·잘못된 입력 차단이 정상 작동한다", () => {
    const csvStr = companiesToCsv(companies.slice(0, 2));
    expect(csvStr).toContain("Contoro Robotics");

    const xlsxBuf = companiesToXlsxArrayBuffer(companies.slice(0, 2), sources.slice(0, 2));
    expect(xlsxBuf.byteLength).toBeGreaterThan(500);

    // Upload CSV with 1 valid new company, 1 duplicate, 1 invalid founded_year
    const sampleCsv = [
      "name,name_kr,country,founded_year,sector,funding_stage,latest_round_amount,latest_round_currency",
      "TestBot AI,테스트봇,South Korea,2024,로보틱스,Seed,2000000,USD",
      "Contoro Robotics,콘토로,USA,2022,산업 자동화,Series A,12000000,USD",
      "BrokenYear Co,오류기업,USA,1800,반도체,Seed,1000000,USD",
    ].join("\n");
    const enc = new TextEncoder().encode(sampleCsv);
    const parsed = parseUploadedCompaniesFile(enc.buffer as ArrayBuffer, "upload_test.csv", companies);

    expect(parsed.added.length).toBe(1);
    expect(parsed.added[0].name).toBe("TestBot AI");
    expect(parsed.added[0].isUserAdded).toBe(true);
    expect(parsed.skippedDuplicates).toContain("Contoro Robotics");
    expect(parsed.errors.length).toBe(1);
  });

  it("6. 투자 검토서 14섹션 및 데이터 품질 보고서가 실제 데이터 변경을 동적으로 반영한다", () => {
    const contoro = companies.find((c) => c.id === "cmp-contoro")!;
    const memo = generateInvestmentMemo(contoro, companies, rounds, sources, affiliates);
    expect(memo.markdown).toContain("## 1. Executive Summary");
    expect(memo.markdown).toContain("## 10. CVC 전략적 시너지 가설");
    expect(memo.markdown).toContain("## 14. 참고자료 및 출처");
    expect(memo.html).toContain("Contoro Robotics");

    const dqReport = generateDynamicReport({
      type: "data_quality",
      companies,
      rounds,
      sources,
      news: [],
      sectors: [],
      affiliates,
    });
    expect(dqReport.markdown).toContain("대상 기업: 22개사");
  });
});
