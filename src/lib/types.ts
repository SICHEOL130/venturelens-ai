export type SectorName =
  | "AI 및 Physical AI"
  | "로보틱스"
  | "산업 자동화"
  | "반도체"
  | "에너지";

export type RelationshipType = "doosan_portfolio" | "benchmark_peer" | "user_added";

export type EvaluationKey =
  | "techCompetitiveness"
  | "marketGrowth"
  | "commercialization"
  | "cvcSynergy"
  | "financialHealth"
  | "teamExecution";

export interface EvaluationCriterionScore {
  score: number | null; // 1..5 or null (N/A)
  rationale: string;
}

export type EvaluationScoreMap = Record<EvaluationKey, EvaluationCriterionScore>;

export interface PublicFinancials {
  isPublic: boolean;
  revenue: number | null;
  revenueYear: string | null;
  profitability: string | null;
  note: string;
}

export interface Company {
  id: string;
  name: string;
  nameKr: string;
  country: string;
  hq: string;
  foundedYear: number | null;
  website: string;
  sector: SectorName;
  subSector: string;
  techTags: string[];
  relationshipType: RelationshipType;
  deepDive: boolean;
  coreProduct: string;
  problemSolved: string;
  businessModel: string;
  targetCustomers: string;
  disclosedCustomersPartners: string;
  competitors: string[];
  fundingStage: string;
  latestFundingDate: string | null;
  latestRoundAmount: number | null;
  latestRoundCurrency: "USD" | "KRW" | "JPY" | null;
  latestRoundAmountUsdM: number | null;
  totalDisclosedFunding: number | null;
  totalFundingCurrency: "USD" | "KRW" | "JPY" | null;
  totalDisclosedFundingUsdM: number | null;
  disclosedValuation: number | null;
  disclosedValuationUsdM: number | null;
  investors: string[];
  publicFinancials: PublicFinancials;
  techAdvantageEvidence: string[];
  keyRisks: string[];
  cvcSynergyNotes: string;
  commercializationStage: string;
  performanceMetrics: {
    throughputPph: string;
    maxPayload: string;
    deploymentScale: string;
  };
  sourceIds: string[];
  latestSourceDate: string | null;
  verifiedDate: string;
  dataReliability: "High" | "Medium" | "Low" | "User Input";
  missingInfo: string[];
  deepDiveAnalysis?: {
    facts: string[];
    analystInterpretations: string[];
  };
  evaluationScores: EvaluationScoreMap;
  isUserAdded?: boolean;
}

export interface FundingRound {
  roundId: string;
  companyId: string;
  companyName: string;
  stage: string;
  announcedDate: string;
  amount: number | null;
  currency: "USD" | "KRW" | "JPY";
  amountUsdM: number | null;
  postValuationUsdM: number | null;
  investors: string[];
  doosanParticipated: boolean;
  sourceIds: string[];
}

export type SourceType =
  | "official_company"
  | "official_release"
  | "official_posting"
  | "third_party_media"
  | "regulatory_filing"
  | "research_report"
  | "user_submitted";

export type UrlGranularity =
  | "direct_article"
  | "official_filing"
  | "product_or_archive"
  | "homepage_only";

export type VerificationStatus =
  | "verified_cross_checked"
  | "verified_single_source"
  | "partial_archive_only"
  | "unverified_offline";

export interface SourceItem {
  sourceId: string;
  title: string;
  publisher: string;
  url: string;
  urlGranularity?: UrlGranularity;
  publishedDate: string;
  verifiedDate: string;
  supportedFacts: string;
  sourceType: SourceType;
  reliability: "High" | "Medium" | "Low" | "Unverified";
  verificationStatus: VerificationStatus;
  companyIds: string[];
}

export interface NewsItem {
  id: string;
  eventId: string;
  title: string;
  companyId: string | null;
  companyName: string;
  sector: SectorName;
  category: string;
  publishedDate: string;
  eventDate: string;
  summary: string;
  investmentSignificance: string;
  sourceId: string | null;
  url: string;
  reliability: "High" | "Medium" | "User Input";
  duplicateCount: number;
}

export interface MarketSizeEntry {
  segment: string;
  agency: string;
  baseYear: number;
  baseValueUsdB: number | null;
  forecastYear: number | null;
  forecastValueUsdB: number | null;
  cagrPct: number | null;
  region: string;
  definition: string;
  sourceId: string;
}

export interface IndustrySector {
  id: string;
  name: SectorName;
  nameEn: string;
  priority: string;
  commercializationStage: string;
  valueChain: {
    stage: string;
    description: string;
    companyIds: string[];
  }[];
  marketSizes: MarketSizeEntry[];
  growthDrivers: string[];
  entryBarriers: string[];
  keyCustomers: string;
  supplyChainStructure: string;
  keyRisks: string[];
}

export interface CvcAffiliate {
  id: string;
  groupName: string;
  name: string;
  nameEn: string;
  pillar: string;
  coreBusiness: string;
  targetSynergyTags: string[];
  sourceId: string | null;
  isCustom?: boolean;
}

export interface FinancialScenarioInput {
  id: string;
  name: string;
  isHypothetical: boolean;
  currency: "USD" | "KRW";
  priorRevenue: number;
  currentRevenue: number;
  cogs: number;
  operatingExpenses: number;
  cashBalance: number;
  monthlyGrossBurn: number;
  monthlyCashInflow: number;
  fixedCostsAnnual: number;
  variableCostRatio: number; // 0..1
  investmentAmount: number;
  preMoneyValuation: number;
  futureDilutionPct: number; // 0..90
  exitYear: number;
  exitRevenue: number;
  exitEvRevenueMultiple: number;
}

export interface FxReference {
  baseDate: string;
  USD_TO_KRW: number;
  JPY_TO_KRW: number;
  disclaimer: string;
}

export type NavTabId =
  | "overview"
  | "sourcing"
  | "company"
  | "industry"
  | "competitor"
  | "synergy"
  | "evaluation"
  | "financial"
  | "news"
  | "agent"
  | "memo"
  | "reports"
  | "sources";

export interface GeneratedReport {
  id: string;
  type:
    | "industry_trend"
    | "startup_comparison"
    | "company_deep_dive"
    | "investment_memo"
    | "cvc_synergy"
    | "weekly_news"
    | "data_quality";
  title: string;
  createdAt: string;
  asOfDate: string;
  targetName: string;
  markdown: string;
  html: string;
  sourceIds: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  detail: string;
}
