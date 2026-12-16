import { Company, EvaluationKey } from "./types";

export interface EvaluationWeightConfig {
  techCompetitiveness: number;
  marketGrowth: number;
  commercialization: number;
  cvcSynergy: number;
  financialHealth: number;
  teamExecution: number;
}

export const DEFAULT_WEIGHTS: EvaluationWeightConfig = {
  techCompetitiveness: 25,
  marketGrowth: 20,
  commercialization: 20,
  cvcSynergy: 20,
  financialHealth: 10,
  teamExecution: 5,
};

export const EVALUATION_CRITERIA_META: {
  key: EvaluationKey;
  label: string;
  labelEn: string;
  rubric: string;
}[] = [
  {
    key: "techCompetitiveness",
    label: "기술 경쟁력",
    labelEn: "Tech Competitiveness",
    rubric: "원천 특허/수상, 공개 성능 스펙, 기술적 진입장벽 및 재현 난이도 (1~5점)",
  },
  {
    key: "marketGrowth",
    label: "시장 성장 가능성",
    labelEn: "Market Growth",
    rubric: "목표 시장 CAGR, 구조적 인력·공급 병목 해소 필요성 및 확장 여력 (1~5점)",
  },
  {
    key: "commercialization",
    label: "사업화 및 수익모델",
    labelEn: "Commercialization & BM",
    rubric: "상용 배치 레퍼런스, 고객 검증, 반복 수익성 및 확장성 (1~5점)",
  },
  {
    key: "cvcSynergy",
    label: "CVC 전략적 시너지",
    labelEn: "CVC Strategic Synergy",
    rubric: "모기업·계열사 제품·공정·공급망 연결성 및 전략적 협업 현실성 (1~5점)",
  },
  {
    key: "financialHealth",
    label: "재무 건전성",
    labelEn: "Financial Health",
    rubric: "공개 매출·수익성·현금흐름 확인 가능 여부 (비상장 미공개 시 N/A, 임의 중간점수 미부여)",
  },
  {
    key: "teamExecution",
    label: "팀 및 실행 역량",
    labelEn: "Team & Execution",
    rubric: "창업팀 도메인 전문성, 투자·파트너십 유치 및 마일스톤 실행 이력 (1~5점)",
  },
];

export interface CompanyEvaluationResult {
  companyId: string;
  companyName: string;
  sector: string;
  relationshipType: string;
  weightedScoreObserved: number | null; // 1.00..5.00 based ONLY on non-null criteria
  observedWeightSum: number; // % of total weight that has evidence
  evidenceCoveragePct: number; // count of scored criteria / 6 * 100
  scoredCount: number;
  totalCriteriaCount: number;
  missingCriteria: EvaluationKey[];
  completionStatus: "완료" | "부분 완료 (N/A 존재)" | "평가 불가";
  cautionFlag: string | null;
  weightValid: boolean;
}

export function validateWeights(weights: EvaluationWeightConfig): {
  valid: boolean;
  sum: number;
  message: string;
} {
  const values = Object.values(weights);
  if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 100)) {
    return {
      valid: false,
      sum: NaN,
      message: "모든 가중치는 0~100 사이의 유효한 숫자여야 합니다.",
    };
  }
  const sum = Math.round(values.reduce((acc, v) => acc + v, 0) * 100) / 100;
  if (Math.abs(sum - 100) > 0.01) {
    return {
      valid: false,
      sum,
      message: `가중치 합계가 ${sum}%입니다. 합계가 정확히 100%가 되도록 조정해 주세요.`,
    };
  }
  return { valid: true, sum: 100, message: "가중치 합계 100% 검증 통과" };
}

/**
 * 데이터 부족 항목(score === null)에 임의 중간 점수를 부여하지 않고,
 * 확인 가능한 항목의 가중합을 확인 가능 가중치 합으로 정규화해 산출합니다.
 */
export function evaluateCompany(
  company: Company,
  weights: EvaluationWeightConfig = DEFAULT_WEIGHTS
): CompanyEvaluationResult {
  const check = validateWeights(weights);
  const keys = EVALUATION_CRITERIA_META.map((m) => m.key);
  let weightedSum = 0;
  let observedWeight = 0;
  let scoredCount = 0;
  const missingCriteria: EvaluationKey[] = [];

  for (const key of keys) {
    const entry = company.evaluationScores?.[key];
    const score = entry?.score;
    const w = weights[key];
    if (score !== null && score !== undefined && Number.isFinite(score) && score >= 1 && score <= 5) {
      weightedSum += score * w;
      observedWeight += w;
      scoredCount += 1;
    } else {
      missingCriteria.push(key);
    }
  }

  const evidenceCoveragePct = Math.round((scoredCount / keys.length) * 1000) / 10;
  const weightedScoreObserved =
    check.valid && observedWeight > 0
      ? Math.round((weightedSum / observedWeight) * 100) / 100
      : null;

  let completionStatus: CompanyEvaluationResult["completionStatus"] = "완료";
  if (scoredCount === 0) completionStatus = "평가 불가";
  else if (missingCriteria.length > 0) completionStatus = "부분 완료 (N/A 존재)";

  let cautionFlag: string | null = null;
  if (evidenceCoveragePct < 60) {
    cautionFlag = `근거 확보율 낮음(${evidenceCoveragePct}%) — 높은 점수만으로 우수 기업 판정 금지`;
  } else if (missingCriteria.includes("financialHealth")) {
    cautionFlag = "비상장 재무(Financial Health) N/A 제외 산출 — 실사 단계 재무 검증 필수";
  }

  return {
    companyId: company.id,
    companyName: company.name,
    sector: company.sector,
    relationshipType: company.relationshipType,
    weightedScoreObserved,
    observedWeightSum: Math.round(observedWeight * 10) / 10,
    evidenceCoveragePct,
    scoredCount,
    totalCriteriaCount: keys.length,
    missingCriteria,
    completionStatus,
    cautionFlag,
    weightValid: check.valid,
  };
}

export interface SensitivityPoint {
  scenarioName: string;
  weights: EvaluationWeightConfig;
  rankings: {
    companyId: string;
    companyName: string;
    score: number | null;
    rank: number;
    evidenceCoveragePct: number;
  }[];
}

export function runWeightSensitivityAnalysis(companies: Company[]): SensitivityPoint[] {
  const presets: { name: string; weights: EvaluationWeightConfig }[] = [
    { name: "기본 균형 (Default)", weights: DEFAULT_WEIGHTS },
    {
      name: "CVC 시너지 중시 (40%)",
      weights: {
        techCompetitiveness: 20,
        marketGrowth: 15,
        commercialization: 15,
        cvcSynergy: 40,
        financialHealth: 5,
        teamExecution: 5,
      },
    },
    {
      name: "기술 원천력 중시 (40%)",
      weights: {
        techCompetitiveness: 40,
        marketGrowth: 20,
        commercialization: 15,
        cvcSynergy: 10,
        financialHealth: 10,
        teamExecution: 5,
      },
    },
    {
      name: "상용화·재무 보수형 (50%)",
      weights: {
        techCompetitiveness: 20,
        marketGrowth: 15,
        commercialization: 30,
        cvcSynergy: 10,
        financialHealth: 20,
        teamExecution: 5,
      },
    },
  ];

  return presets.map((p) => {
    const evaluated = companies
      .map((c) => evaluateCompany(c, p.weights))
      .sort((a, b) => {
        // Low evidence coverage (<60%) should never outrank well-evidenced companies blindly
        const aQualified = a.evidenceCoveragePct >= 60 ? 1 : 0;
        const bQualified = b.evidenceCoveragePct >= 60 ? 1 : 0;
        if (aQualified !== bQualified) return bQualified - aQualified;
        return (b.weightedScoreObserved ?? -1) - (a.weightedScoreObserved ?? -1);
      });

    return {
      scenarioName: p.name,
      weights: p.weights,
      rankings: evaluated.map((e, idx) => ({
        companyId: e.companyId,
        companyName: e.companyName,
        score: e.weightedScoreObserved,
        rank: idx + 1,
        evidenceCoveragePct: e.evidenceCoveragePct,
      })),
    };
  });
}
