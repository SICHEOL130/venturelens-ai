import * as XLSX from "xlsx";
import { Company, FundingRound, SectorName, SourceItem } from "./types";

const VALID_SECTORS: SectorName[] = [
  "AI 및 Physical AI",
  "로보틱스",
  "산업 자동화",
  "반도체",
  "에너지",
];

export interface DataQualityMetrics {
  totalCompanies: number;
  sourceCoveragePct: number; // 출처 ID 등록률 (sourceId 존재 비율)
  directOriginalUrlRatePct: number; // 개별 원문·공시 URL 비율 (홈페이지 루트 제외)
  verifiedSourceRatePct: number; // 독립 교차검증 출처 비율 (개별 원문 기반 교차확인)
  companyCrossVerifiedRatePct: number; // 개별 원문 교차검증 출처를 보유한 기업 비율
  homepageOrArchiveSourceCount: number;
  coreFieldCompletenessPct: number;
  duplicateCompanyCount: number;
  duplicateRoundCount: number;
  duplicateRatePct: number;
  freshnessRatePct: number; // within 24 months of 2026-12-16
  staleSourceIds: string[];
  numericConflictCount: number;
  numericConflicts: string[];
  companyMissingSummary: {
    companyId: string;
    companyName: string;
    missingCount: number;
    completenessPct: number;
    missingFields: string[];
  }[];
}

export function isDirectOriginalUrl(s: SourceItem): boolean {
  if (s.urlGranularity) {
    return s.urlGranularity === "direct_article" || s.urlGranularity === "official_filing";
  }
  try {
    const u = new URL(s.url);
    const path = u.pathname.replace(/\/+$/, "");
    return path.length > 0 || u.search.length > 0;
  } catch {
    return false;
  }
}

export function normalizeCompanyKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(inc|corp|corporation|co|ltd|llc|company|robotics)\b/g, "")
    .replace(/[^a-z0-9가-힣]/g, "")
    .trim();
}

export function detectDuplicateCompanies(companies: Company[]): {
  duplicates: { key: string; names: string[] }[];
  count: number;
} {
  const map = new Map<string, string[]>();
  for (const c of companies) {
    const k = c.name.toLowerCase().replace(/[^a-z0-9가-힣]/g, "");
    const list = map.get(k) ?? [];
    list.push(c.name);
    map.set(k, list);
  }
  const duplicates = Array.from(map.entries())
    .filter(([, names]) => names.length > 1)
    .map(([key, names]) => ({ key, names }));
  return { duplicates, count: duplicates.reduce((acc, d) => acc + (d.names.length - 1), 0) };
}

export function detectDuplicateRounds(rounds: FundingRound[]): {
  count: number;
  keys: string[];
} {
  const seen = new Set<string>();
  const dups: string[] = [];
  for (const r of rounds) {
    const key = `${r.companyId}|${r.stage.toLowerCase()}|${r.announcedDate}`;
    if (seen.has(key)) dups.push(key);
    else seen.add(key);
  }
  return { count: dups.length, keys: dups };
}

export function calculateDataQuality(
  companies: Company[],
  rounds: FundingRound[],
  sources: SourceItem[],
  asOfDate = "2026-12-16"
): DataQualityMetrics {
  const sourceMap = new Map(sources.map((s) => [s.sourceId, s]));
  const totalCompanies = companies.length;
  const companiesWithValidSources = companies.filter(
    (c) => c.sourceIds.length > 0 && c.sourceIds.some((id) => sourceMap.has(id))
  ).length;
  const sourceCoveragePct =
    totalCompanies > 0 ? Math.round((companiesWithValidSources / totalCompanies) * 1000) / 10 : 0;

  const coreFields: { label: string; check: (c: Company) => boolean }[] = [
    { label: "국가/본사", check: (c) => Boolean(c.country && c.hq) },
    { label: "설립연도", check: (c) => c.foundedYear !== null },
    { label: "공식 홈페이지", check: (c) => Boolean(c.website) },
    { label: "핵심 제품", check: (c) => Boolean(c.coreProduct) },
    { label: "사업모델", check: (c) => Boolean(c.businessModel) },
    { label: "투자 단계", check: (c) => Boolean(c.fundingStage) },
    { label: "최신 라운드 금액", check: (c) => c.latestRoundAmount !== null },
    { label: "공개 기업가치", check: (c) => c.disclosedValuation !== null },
    { label: "공개 매출", check: (c) => c.publicFinancials.revenue !== null },
    { label: "출처 연결", check: (c) => c.sourceIds.length > 0 },
  ];

  let totalCoreCells = 0;
  let filledCoreCells = 0;
  const companyMissingSummary = companies.map((c) => {
    const missingFields: string[] = [];
    for (const f of coreFields) {
      totalCoreCells += 1;
      if (f.check(c)) filledCoreCells += 1;
      else missingFields.push(f.label);
    }
    const completenessPct = Math.round(((coreFields.length - missingFields.length) / coreFields.length) * 1000) / 10;
    return {
      companyId: c.id,
      companyName: c.name,
      missingCount: missingFields.length,
      completenessPct,
      missingFields,
    };
  });

  const coreFieldCompletenessPct =
    totalCoreCells > 0 ? Math.round((filledCoreCells / totalCoreCells) * 1000) / 10 : 0;

  const dupCompanies = detectDuplicateCompanies(companies);
  const dupRounds = detectDuplicateRounds(rounds);
  const totalEntities = companies.length + rounds.length;
  const duplicateRatePct =
    totalEntities > 0
      ? Math.round(((dupCompanies.count + dupRounds.count) / totalEntities) * 1000) / 10
      : 0;

  const directOriginalSources = sources.filter((s) => isDirectOriginalUrl(s)).length;
  const directOriginalUrlRatePct =
    sources.length > 0 ? Math.round((directOriginalSources / sources.length) * 1000) / 10 : 0;

  const homepageOrArchiveSourceCount = sources.length - directOriginalSources;

  // Fact verification requires BOTH a direct original article/filing URL AND cross-checked status
  const verifiedSources = sources.filter(
    (s) => isDirectOriginalUrl(s) && s.verificationStatus === "verified_cross_checked"
  ).length;
  const verifiedSourceRatePct =
    sources.length > 0 ? Math.round((verifiedSources / sources.length) * 1000) / 10 : 0;

  const companiesWithCrossVerifiedFact = companies.filter((c) =>
    c.sourceIds.some((id) => {
      const s = sourceMap.get(id);
      return Boolean(s && isDirectOriginalUrl(s) && s.verificationStatus === "verified_cross_checked");
    })
  ).length;
  const companyCrossVerifiedRatePct =
    totalCompanies > 0
      ? Math.round((companiesWithCrossVerifiedFact / totalCompanies) * 1000) / 10
      : 0;

  // Freshness threshold: within 24 months of asOfDate (2024-12-16 .. 2026-12-16)
  const asOfMs = Date.parse(asOfDate);
  const staleThresholdMs = 730 * 24 * 60 * 60 * 1000;
  const staleSourceIds: string[] = [];
  for (const s of sources) {
    const pubMs = Date.parse(s.publishedDate);
    if (!Number.isNaN(pubMs) && asOfMs - pubMs > staleThresholdMs) {
      staleSourceIds.push(s.sourceId);
    }
  }
  const freshnessRatePct =
    sources.length > 0
      ? Math.round(((sources.length - staleSourceIds.length) / sources.length) * 1000) / 10
      : 0;

  // Numeric conflict detection: e.g., latestRoundAmount > totalDisclosedFunding (same currency), or round mismatch
  const numericConflicts: string[] = [];
  for (const c of companies) {
    if (
      c.latestRoundAmount !== null &&
      c.totalDisclosedFunding !== null &&
      c.latestRoundCurrency === c.totalFundingCurrency &&
      c.latestRoundAmount > c.totalDisclosedFunding
    ) {
      numericConflicts.push(
        `${c.name}: 최신 라운드 금액이 누적 공개 투자금보다 큽니다.`
      );
    }
    const latestRound = rounds
      .filter((r) => r.companyId === c.id)
      .sort((a, b) => b.announcedDate.localeCompare(a.announcedDate))[0];
    if (
      latestRound &&
      c.latestRoundAmount !== null &&
      latestRound.amount !== null &&
      latestRound.currency === c.latestRoundCurrency &&
      Math.abs(latestRound.amount - c.latestRoundAmount) > 1
    ) {
      numericConflicts.push(
        `${c.name}: companies.json 최신 라운드 금액과 funding-rounds.json 금액 불일치`
      );
    }
  }

  return {
    totalCompanies,
    sourceCoveragePct,
    directOriginalUrlRatePct,
    verifiedSourceRatePct,
    companyCrossVerifiedRatePct,
    homepageOrArchiveSourceCount,
    coreFieldCompletenessPct,
    duplicateCompanyCount: dupCompanies.count,
    duplicateRoundCount: dupRounds.count,
    duplicateRatePct,
    freshnessRatePct,
    staleSourceIds,
    numericConflictCount: numericConflicts.length,
    numericConflicts,
    companyMissingSummary,
  };
}

export interface UploadCompanyResult {
  added: Company[];
  skippedDuplicates: string[];
  errors: string[];
}

export function parseUploadedCompaniesFile(
  buffer: ArrayBuffer,
  fileName: string,
  existingCompanies: Company[]
): UploadCompanyResult {
  const lower = fileName.toLowerCase();
  if (!lower.endsWith(".csv") && !lower.endsWith(".xlsx") && !lower.endsWith(".xls")) {
    throw new Error("CSV, XLSX, XLS 파일만 업로드할 수 있습니다.");
  }
  if (buffer.byteLength === 0) throw new Error("빈 파일은 업로드할 수 없습니다.");
  if (buffer.byteLength > 5 * 1024 * 1024) throw new Error("파일 크기는 5MB 이하여야 합니다.");

  let workbook: XLSX.WorkBook;
  if (lower.endsWith(".csv")) {
    const text = new TextDecoder("utf-8").decode(new Uint8Array(buffer));
    workbook = XLSX.read(text, { type: "string" });
  } else {
    workbook = XLSX.read(buffer, { type: "array" });
  }

  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) throw new Error("시트를 찾을 수 없습니다.");
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheet], {
    defval: "",
  });
  if (rows.length === 0) throw new Error("업로드된 파일에 데이터 행이 없습니다.");

  const existingNames = new Set(existingCompanies.map((c) => c.name.toLowerCase().trim()));
  const added: Company[] = [];
  const skippedDuplicates: string[] = [];
  const errors: string[] = [];

  rows.forEach((row, idx) => {
    const rowNo = idx + 2;
    const name = String(row.name ?? row.company_name ?? row["기업명"] ?? "").trim();
    if (!name) {
      errors.push(`${rowNo}행: 필수 항목 '기업명(name)'이 누락되어 제외했습니다.`);
      return;
    }
    if (existingNames.has(name.toLowerCase())) {
      skippedDuplicates.push(name);
      return;
    }

    const rawSector = String(row.sector ?? row["산업분야"] ?? "산업 자동화").trim();
    const sector: SectorName = VALID_SECTORS.includes(rawSector as SectorName)
      ? (rawSector as SectorName)
      : "산업 자동화";

    const rawYear = row.founded_year ?? row["설립연도"] ?? "";
    let foundedYear: number | null = null;
    if (rawYear !== "" && rawYear !== "N/A") {
      const y = Number(rawYear);
      if (!Number.isInteger(y) || y < 1900 || y > 2026) {
        errors.push(`${rowNo}행(${name}): 잘못된 설립연도('${rawYear}')로 제외했습니다.`);
        return;
      }
      foundedYear = y;
    }

    const rawAmt = row.latest_round_amount ?? row["투자금액"] ?? "";
    let latestRoundAmount: number | null = null;
    if (rawAmt !== "" && rawAmt !== "N/A") {
      const n = Number(String(rawAmt).replace(/,/g, ""));
      if (!Number.isFinite(n) || n < 0) {
        errors.push(`${rowNo}행(${name}): 잘못된 투자 금액('${rawAmt}')으로 제외했습니다.`);
        return;
      }
      latestRoundAmount = n;
    }

    const rawCurr = String(row.latest_round_currency ?? row["통화"] ?? "USD").trim().toUpperCase();
    const currency: "USD" | "KRW" | "JPY" =
      rawCurr === "KRW" || rawCurr === "JPY" ? rawCurr : "USD";

    const usdM =
      latestRoundAmount !== null
        ? currency === "USD"
          ? Math.round((latestRoundAmount / 1_000_000) * 100) / 100
          : currency === "KRW"
          ? Math.round((latestRoundAmount / 1400 / 1_000_000) * 100) / 100
          : Math.round(((latestRoundAmount * 9.2) / 1400 / 1_000_000) * 100) / 100
        : null;

    const id = `cmp-user-${Date.now()}-${idx}`;
    existingNames.add(name.toLowerCase());
    added.push({
      id,
      name,
      nameKr: String(row.name_kr ?? row["한글명"] ?? name).trim(),
      country: String(row.country ?? row["국가"] ?? "미공개").trim() || "미공개",
      hq: String(row.hq ?? row["본사"] ?? "미공개").trim() || "미공개",
      foundedYear,
      website: String(row.website ?? row["홈페이지"] ?? "").trim(),
      sector,
      subSector: String(row.sub_sector ?? row["기술분야"] ?? "사용자 업로드 기업").trim(),
      techTags: String(row.tech_tags ?? row["키워드"] ?? sector)
        .split(/[|,]/g)
        .map((s) => s.trim())
        .filter(Boolean),
      relationshipType: "user_added",
      deepDive: false,
      coreProduct: String(row.core_product ?? row["핵심제품"] ?? "사용자 입력(추가 조사 필요)").trim(),
      problemSolved: String(row.problem_solved ?? "사용자 입력(추가 조사 필요)").trim(),
      businessModel: String(row.business_model ?? row["사업모델"] ?? "미공개").trim(),
      targetCustomers: String(row.target_customers ?? "미공개").trim(),
      disclosedCustomersPartners: "미공개",
      competitors: [],
      fundingStage: String(row.funding_stage ?? row["투자단계"] ?? "미확인").trim(),
      latestFundingDate: String(row.latest_funding_date ?? "").trim() || null,
      latestRoundAmount,
      latestRoundCurrency: latestRoundAmount !== null ? currency : null,
      latestRoundAmountUsdM: usdM,
      totalDisclosedFunding: null,
      totalFundingCurrency: null,
      totalDisclosedFundingUsdM: null,
      disclosedValuation: null,
      disclosedValuationUsdM: null,
      investors: String(row.investors ?? "")
        .split(/[|,]/g)
        .map((s) => s.trim())
        .filter(Boolean),
      publicFinancials: {
        isPublic: false,
        revenue: null,
        revenueYear: null,
        profitability: null,
        note: "사용자 업로드 데이터 — 재무 정보 미확인",
      },
      techAdvantageEvidence: [],
      keyRisks: ["사용자 업로드 데이터로 제3자 출처 교차 검증 필요"],
      cvcSynergyNotes: "사용자 업로드 기업 — CVC 시너지 검토 모듈에서 계열사별 연계 가능성 확인 필요",
      commercializationStage: "미확인",
      performanceMetrics: { throughputPph: "N/A", maxPayload: "N/A", deploymentScale: "N/A" },
      sourceIds: [],
      latestSourceDate: null,
      verifiedDate: "2026-12-16",
      dataReliability: "User Input",
      missingInfo: ["공식 출처 URL 등록 필요", "기술 차별성·재무·고객사 검증 필요"],
      evaluationScores: {
        techCompetitiveness: { score: null, rationale: "미평가 (사용자 업로드)" },
        marketGrowth: { score: null, rationale: "미평가 (사용자 업로드)" },
        commercialization: { score: null, rationale: "미평가 (사용자 업로드)" },
        cvcSynergy: { score: null, rationale: "미평가 (사용자 업로드)" },
        financialHealth: { score: null, rationale: "미평가 (사용자 업로드)" },
        teamExecution: { score: null, rationale: "미평가 (사용자 업로드)" },
      },
      isUserAdded: true,
    });
  });

  return { added, skippedDuplicates, errors };
}

export function companiesToCsv(companies: Company[]): string {
  const headers = [
    "id",
    "name",
    "name_kr",
    "country",
    "founded_year",
    "sector",
    "sub_sector",
    "relationship_type",
    "funding_stage",
    "latest_funding_date",
    "latest_round_amount",
    "latest_round_currency",
    "latest_round_usd_m",
    "disclosed_valuation_usd_m",
    "core_product",
    "source_ids",
    "data_reliability",
  ];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = companies.map((c) =>
    [
      c.id,
      c.name,
      c.nameKr,
      c.country,
      c.foundedYear ?? "N/A",
      c.sector,
      c.subSector,
      c.relationshipType,
      c.fundingStage,
      c.latestFundingDate ?? "N/A",
      c.latestRoundAmount ?? "N/A",
      c.latestRoundCurrency ?? "N/A",
      c.latestRoundAmountUsdM ?? "N/A",
      c.disclosedValuationUsdM ?? "N/A",
      c.coreProduct,
      c.sourceIds.join("|"),
      c.dataReliability,
    ]
      .map(esc)
      .join(",")
  );
  return "\uFEFF" + [headers.join(","), ...rows].join("\n");
}

export function companiesToXlsxArrayBuffer(
  companies: Company[],
  sources: SourceItem[]
): ArrayBuffer {
  const wb = XLSX.utils.book_new();
  const cmpRows = companies.map((c) => ({
    기업명: c.name,
    한글명: c.nameKr,
    국가: c.country,
    설립연도: c.foundedYear ?? "N/A",
    산업분야: c.sector,
    기술분야: c.subSector,
    구분: c.relationshipType,
    투자단계: c.fundingStage,
    최근투자일: c.latestFundingDate ?? "N/A",
    최근투자금액: c.latestRoundAmount ?? "N/A",
    통화: c.latestRoundCurrency ?? "N/A",
    USD환산M: c.latestRoundAmountUsdM ?? "N/A",
    공개기업가치USD_M: c.disclosedValuationUsdM ?? "N/A",
    출처ID: c.sourceIds.join(", "),
    신뢰도: c.dataReliability,
  }));
  const srcRows = sources.map((s) => ({
    SourceID: s.sourceId,
    제목: s.title,
    발표기관: s.publisher,
    URL: s.url,
    발표일: s.publishedDate,
    확인일: s.verifiedDate,
    출처유형: s.sourceType,
    검증상태: s.verificationStatus,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cmpRows), "Companies");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(srcRows), "Sources");
  return XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
}
