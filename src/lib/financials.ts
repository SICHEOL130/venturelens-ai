import { FinancialScenarioInput } from "./types";

export interface FinancialMetricsOutput {
  valid: boolean;
  errors: string[];
  warnings: string[];
  revenueGrowthPct: number | null;
  grossProfit: number;
  grossMarginPct: number | null;
  operatingIncome: number;
  operatingMarginPct: number | null;
  monthlyNetBurn: number;
  runwayMonths: number | null;
  runwayStatus: string;
  breakEvenRevenue: number | null;
  postMoneyValuation: number;
  initialOwnershipPct: number | null;
  dilutedOwnershipPct: number | null;
  impliedExitValuation: number;
  investorExitProceeds: number | null;
  moic: number | null;
  irrPct: number | null;
  formulas: { metric: string; formula: string; valueLabel: string }[];
}

export function calculateFinancialMetrics(
  input: FinancialScenarioInput
): FinancialMetricsOutput {
  const errors: string[] = [];
  const warnings: string[] = [];

  const numericChecks: [string, number, boolean][] = [
    ["전기 매출", input.priorRevenue, false],
    ["당기 매출", input.currentRevenue, false],
    ["매출원가(COGS)", input.cogs, false],
    ["판관비(OpEx)", input.operatingExpenses, false],
    ["현금 보유액", input.cashBalance, false],
    ["월 총 현금지출", input.monthlyGrossBurn, false],
    ["월 현금유입", input.monthlyCashInflow, false],
    ["연간 고정비", input.fixedCostsAnnual, false],
    ["투자 금액", input.investmentAmount, true],
    ["투자 전 기업가치(Pre-Money)", input.preMoneyValuation, false],
    ["회수 시점(년)", input.exitYear, true],
    ["회수 시점 예상 매출", input.exitRevenue, false],
    ["Exit EV/Revenue 멀티플", input.exitEvRevenueMultiple, false],
  ];

  for (const [label, val, mustBePositive] of numericChecks) {
    if (!Number.isFinite(val) || val < 0 || (mustBePositive && val <= 0)) {
      errors.push(`${label}은(는) ${mustBePositive ? "0보다 큰" : "0 이상의"} 유효한 숫자여야 합니다.`);
    }
  }
  if (!Number.isFinite(input.variableCostRatio) || input.variableCostRatio < 0 || input.variableCostRatio >= 1) {
    errors.push("변동비율(Variable Cost Ratio)은 0 이상 1 미만(0%~99.9%)이어야 손익분기점 계산이 가능합니다.");
  }
  if (!Number.isFinite(input.futureDilutionPct) || input.futureDilutionPct < 0 || input.futureDilutionPct >= 100) {
    errors.push("후속 라운드 희석률은 0% 이상 100% 미만이어야 합니다.");
  }

  const revenueGrowthPct =
    input.priorRevenue > 0
      ? Math.round(((input.currentRevenue - input.priorRevenue) / input.priorRevenue) * 10000) / 100
      : null;
  if (input.priorRevenue === 0) {
    warnings.push("전기 매출이 0이므로 매출 성장률(YoY)은 분모 0 방어로 N/A 처리되었습니다.");
  }

  const grossProfit = input.currentRevenue - input.cogs;
  const grossMarginPct =
    input.currentRevenue > 0
      ? Math.round((grossProfit / input.currentRevenue) * 10000) / 100
      : null;

  const operatingIncome = grossProfit - input.operatingExpenses;
  const operatingMarginPct =
    input.currentRevenue > 0
      ? Math.round((operatingIncome / input.currentRevenue) * 10000) / 100
      : null;

  const monthlyNetBurn = input.monthlyGrossBurn - input.monthlyCashInflow;
  let runwayMonths: number | null = null;
  let runwayStatus = "";
  if (monthlyNetBurn <= 0) {
    runwayMonths = null;
    runwayStatus = "현금흐름 흑자/자급 (Net Burn ≤ 0 — Runway 무한대)";
  } else {
    runwayMonths = Math.round((input.cashBalance / monthlyNetBurn) * 10) / 10;
    runwayStatus =
      runwayMonths < 12
        ? `${runwayMonths}개월 (주의: 12개월 미만, 브릿지/후속 조달 시급)`
        : `${runwayMonths}개월`;
  }

  const contributionMarginRatio = 1 - input.variableCostRatio;
  const breakEvenRevenue =
    contributionMarginRatio > 0
      ? Math.round(input.fixedCostsAnnual / contributionMarginRatio)
      : null;

  const postMoneyValuation = input.preMoneyValuation + input.investmentAmount;
  const initialOwnershipPct =
    postMoneyValuation > 0
      ? Math.round((input.investmentAmount / postMoneyValuation) * 10000) / 100
      : null;

  const dilutedOwnershipPct =
    initialOwnershipPct !== null
      ? Math.round(initialOwnershipPct * (1 - input.futureDilutionPct / 100) * 100) / 100
      : null;

  const impliedExitValuation = input.exitRevenue * input.exitEvRevenueMultiple;
  const investorExitProceeds =
    dilutedOwnershipPct !== null
      ? Math.round(impliedExitValuation * (dilutedOwnershipPct / 100))
      : null;

  const moic =
    investorExitProceeds !== null && input.investmentAmount > 0
      ? Math.round((investorExitProceeds / input.investmentAmount) * 100) / 100
      : null;

  const irrPct =
    moic !== null && moic > 0 && input.exitYear > 0
      ? Math.round((Math.pow(moic, 1 / input.exitYear) - 1) * 10000) / 100
      : moic === 0
      ? -100
      : null;

  const formulas = [
    {
      metric: "매출 성장률 (Revenue Growth)",
      formula: "(당기 매출 - 전기 매출) / 전기 매출 × 100",
      valueLabel: revenueGrowthPct !== null ? `${revenueGrowthPct}%` : "N/A",
    },
    {
      metric: "매출총이익률 (Gross Margin)",
      formula: "(당기 매출 - 매출원가) / 당기 매출 × 100",
      valueLabel: grossMarginPct !== null ? `${grossMarginPct}%` : "N/A",
    },
    {
      metric: "영업이익률 (Operating Margin)",
      formula: "(매출총이익 - 판관비) / 당기 매출 × 100",
      valueLabel: operatingMarginPct !== null ? `${operatingMarginPct}%` : "N/A",
    },
    {
      metric: "잔여 운영기간 (Runway)",
      formula: "현금 보유액 / (월 총지출 - 월 현금유입)",
      valueLabel: runwayStatus,
    },
    {
      metric: "사업 손익분기점 (Break-Even Revenue)",
      formula: "연간 고정비 / (1 - 변동비율)",
      valueLabel: breakEvenRevenue !== null ? `$${breakEvenRevenue.toLocaleString()}` : "N/A",
    },
    {
      metric: "투자 후 지분율 & 희석 지분율",
      formula: "(투자금 / Post-Money) × (1 - 후속 희석률)",
      valueLabel:
        initialOwnershipPct !== null && dilutedOwnershipPct !== null
          ? `초기 ${initialOwnershipPct}% → 희석 후 ${dilutedOwnershipPct}%`
          : "N/A",
    },
    {
      metric: "투자 회수 배수 (MOIC)",
      formula: "(Exit 매출 × EV/Rev 멀티플 × 희석 지분율) / 투자금",
      valueLabel: moic !== null ? `${moic.toFixed(2)}x` : "N/A",
    },
    {
      metric: "연환산 내부수익률 (IRR)",
      formula: "(MOIC ^ (1 / 회수연수) - 1) × 100",
      valueLabel: irrPct !== null ? `${irrPct.toFixed(2)}%` : "N/A",
    },
  ];

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    revenueGrowthPct,
    grossProfit,
    grossMarginPct,
    operatingIncome,
    operatingMarginPct,
    monthlyNetBurn,
    runwayMonths,
    runwayStatus,
    breakEvenRevenue,
    postMoneyValuation,
    initialOwnershipPct,
    dilutedOwnershipPct,
    impliedExitValuation,
    investorExitProceeds,
    moic,
    irrPct,
    formulas,
  };
}
