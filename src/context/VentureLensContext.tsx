"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import companiesJson from "@data/companies.json";
import fundingJson from "@data/funding-rounds.json";
import sourcesJson from "@data/sources.json";
import newsJson from "@data/news.json";
import industryJson from "@data/industry-data.json";
import affiliatesJson from "@data/cvc-affiliates.json";
import financialJson from "@data/sample-financial-scenarios.json";
import {
  AuditLogEntry,
  Company,
  CvcAffiliate,
  EvaluationKey,
  FinancialScenarioInput,
  FundingRound,
  FxReference,
  GeneratedReport,
  IndustrySector,
  NavTabId,
  NewsItem,
  SourceItem,
} from "@/lib/types";
import { DEFAULT_WEIGHTS, EvaluationWeightConfig } from "@/lib/evaluation";
import { calculateDataQuality, DataQualityMetrics } from "@/lib/data-quality";

interface VentureLensContextValue {
  activeTab: NavTabId;
  setActiveTab: (tab: NavTabId) => void;
  companies: Company[];
  rounds: FundingRound[];
  sources: SourceItem[];
  news: NewsItem[];
  sectors: IndustrySector[];
  affiliates: CvcAffiliate[];
  scenarios: FinancialScenarioInput[];
  fxReference: FxReference;
  selectedCompanyId: string;
  setSelectedCompanyId: (id: string) => void;
  compareIds: string[];
  setCompareIds: (ids: string[]) => void;
  watchlistIds: string[];
  toggleWatchlist: (id: string) => void;
  pipelineIds: string[];
  togglePipeline: (id: string) => void;
  weights: EvaluationWeightConfig;
  setWeights: (w: EvaluationWeightConfig) => void;
  reports: GeneratedReport[];
  addReport: (report: GeneratedReport) => void;
  auditLogs: AuditLogEntry[];
  dataQuality: DataQualityMetrics;
  addCompanies: (newCompanies: Company[], reason: string) => void;
  updateCompany: (updated: Company, reason: string) => void;
  updateCompanyScore: (
    companyId: string,
    key: EvaluationKey,
    score: number | null,
    rationale: string
  ) => void;
  addAffiliate: (affiliate: CvcAffiliate) => void;
  addNewsItem: (item: NewsItem) => void;
  addSourceItem: (item: SourceItem) => void;
  resetToVerifiedSnapshot: () => void;
}

const VentureLensContext = createContext<VentureLensContextValue | null>(null);

const INITIAL_COMPANIES = companiesJson.companies as Company[];
const INITIAL_ROUNDS = fundingJson.rounds as FundingRound[];
const INITIAL_SOURCES = sourcesJson.sources as SourceItem[];
const INITIAL_NEWS = newsJson.items as NewsItem[];
const INITIAL_SECTORS = industryJson.sectors as IndustrySector[];
const INITIAL_AFFILIATES = affiliatesJson.affiliates as CvcAffiliate[];
const INITIAL_SCENARIOS = financialJson.scenarios as FinancialScenarioInput[];
const FX_REF = companiesJson.fxReference as FxReference;

export function VentureLensProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<NavTabId>("overview");
  const [companies, setCompanies] = useState<Company[]>(INITIAL_COMPANIES);
  const [rounds] = useState<FundingRound[]>(INITIAL_ROUNDS);
  const [sources, setSources] = useState<SourceItem[]>(INITIAL_SOURCES);
  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);
  const [sectors] = useState<IndustrySector[]>(INITIAL_SECTORS);
  const [affiliates, setAffiliates] = useState<CvcAffiliate[]>(INITIAL_AFFILIATES);
  const [scenarios] = useState<FinancialScenarioInput[]>(INITIAL_SCENARIOS);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("cmp-contoro");
  const [compareIds, setCompareIds] = useState<string[]>([
    "cmp-contoro",
    "cmp-pickle",
    "cmp-dexterity",
  ]);
  const [watchlistIds, setWatchlistIds] = useState<string[]>([
    "cmp-contoro",
    "cmp-hurotics",
    "cmp-roai",
    "cmp-dexterity",
  ]);
  const [pipelineIds, setPipelineIds] = useState<string[]>([
    "cmp-contoro",
    "cmp-mandro",
    "cmp-hurotics",
  ]);
  const [weights, setWeights] = useState<EvaluationWeightConfig>(DEFAULT_WEIGHTS);
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: "LOG-INIT",
      timestamp: "2026-12-16 14:30 KST",
      action: "INIT_DB",
      target: "Verified Snapshot",
      detail: `공개 자료 교차 검증 DB 로드 (${INITIAL_COMPANIES.length}개 기업 · ${INITIAL_SOURCES.length}개 출처 · ${INITIAL_ROUNDS.length}개 라운드)`,
    },
  ]);

  const appendLog = (action: string, target: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString().slice(0, 19).replace("T", " ") + " UTC",
        action,
        target,
        detail,
      },
      ...prev,
    ]);
  };

  const dataQuality = useMemo(
    () => calculateDataQuality(companies, rounds, sources),
    [companies, rounds, sources]
  );

  const toggleWatchlist = (id: string) => {
    setWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const togglePipeline = (id: string) => {
    setPipelineIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addCompanies = (newCompanies: Company[], reason: string) => {
    setCompanies((prev) => [...newCompanies, ...prev]);
    appendLog("ADD_COMPANIES", `${newCompanies.length}개사`, reason);
  };

  const updateCompany = (updated: Company, reason: string) => {
    setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    appendLog("UPDATE_COMPANY", updated.name, reason);
  };

  const updateCompanyScore = (
    companyId: string,
    key: EvaluationKey,
    score: number | null,
    rationale: string
  ) => {
    setCompanies((prev) =>
      prev.map((c) =>
        c.id === companyId
          ? {
              ...c,
              evaluationScores: {
                ...c.evaluationScores,
                [key]: { score, rationale },
              },
            }
          : c
      )
    );
    const targetName = companies.find((c) => c.id === companyId)?.name ?? companyId;
    appendLog(
      "UPDATE_SCORE",
      targetName,
      `${key} 점수 변경 → ${score === null ? "N/A" : `${score}점`}`
    );
  };

  const addAffiliate = (affiliate: CvcAffiliate) => {
    setAffiliates((prev) => [...prev, affiliate]);
    appendLog("ADD_CVC_AFFILIATE", affiliate.name, `${affiliate.groupName} 커스텀 계열사 추가`);
  };

  const addNewsItem = (item: NewsItem) => {
    setNews((prev) => [item, ...prev]);
    appendLog("ADD_NEWS", item.companyName, `뉴스클리핑 추가: ${item.title}`);
  };

  const addSourceItem = (item: SourceItem) => {
    setSources((prev) => [item, ...prev]);
    appendLog("ADD_SOURCE", item.sourceId, `출처 등록 (${item.verificationStatus}): ${item.title}`);
  };

  const addReport = (report: GeneratedReport) => {
    setReports((prev) => [report, ...prev]);
    appendLog("GENERATE_REPORT", report.title, `${report.type} 동적 생성`);
  };

  const resetToVerifiedSnapshot = () => {
    setCompanies(INITIAL_COMPANIES);
    setSources(INITIAL_SOURCES);
    setNews(INITIAL_NEWS);
    setAffiliates(INITIAL_AFFILIATES);
    setWeights(DEFAULT_WEIGHTS);
    appendLog("RESET_DB", "Verified Snapshot", "초기 검증 데이터베이스 스냅샷으로 복원");
  };

  return (
    <VentureLensContext.Provider
      value={{
        activeTab,
        setActiveTab,
        companies,
        rounds,
        sources,
        news,
        sectors,
        affiliates,
        scenarios,
        fxReference: FX_REF,
        selectedCompanyId,
        setSelectedCompanyId,
        compareIds,
        setCompareIds,
        watchlistIds,
        toggleWatchlist,
        pipelineIds,
        togglePipeline,
        weights,
        setWeights,
        reports,
        addReport,
        auditLogs,
        dataQuality,
        addCompanies,
        updateCompany,
        updateCompanyScore,
        addAffiliate,
        addNewsItem,
        addSourceItem,
        resetToVerifiedSnapshot,
      }}
    >
      {children}
    </VentureLensContext.Provider>
  );
}

export function useVentureLens() {
  const ctx = useContext(VentureLensContext);
  if (!ctx) throw new Error("useVentureLens must be used inside VentureLensProvider");
  return ctx;
}
