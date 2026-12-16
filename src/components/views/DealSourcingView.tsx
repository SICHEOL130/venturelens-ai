"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  CheckSquare,
  Plus,
  Search,
  Upload,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { Company, SectorName } from "@/lib/types";
import { parseUploadedCompaniesFile } from "@/lib/data-quality";
import { formatOriginalCurrency, formatUsdMillions, relationshipBadgeLabel } from "@/lib/format";

const SECTORS: ("ALL" | SectorName)[] = [
  "ALL",
  "AI 및 Physical AI",
  "로보틱스",
  "산업 자동화",
  "반도체",
  "에너지",
];

export function DealSourcingView() {
  const {
    companies,
    watchlistIds,
    toggleWatchlist,
    pipelineIds,
    togglePipeline,
    addCompanies,
    setSelectedCompanyId,
    setActiveTab,
    compareIds,
    setCompareIds,
  } = useVentureLens();

  const [query, setQuery] = useState("");
  const [sectorFilter, setSectorFilter] = useState<"ALL" | SectorName>("ALL");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [relFilter, setRelFilter] = useState("ALL");
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [sortBy, setSortBy] = useState<"recent" | "funding" | "name">("recent");

  const [showAddForm, setShowAddForm] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // New company manual form state
  const [newName, setNewName] = useState("");
  const [newNameKr, setNewNameKr] = useState("");
  const [newCountry, setNewCountry] = useState("South Korea");
  const [newSector, setNewSector] = useState<SectorName>("산업 자동화");
  const [newStage, setNewStage] = useState("Series A");
  const [newProduct, setNewProduct] = useState("");
  const [newWebsite, setNewWebsite] = useState("");

  const countries = useMemo(
    () => ["ALL", ...Array.from(new Set(companies.map((c) => c.country)))],
    [companies]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies
      .filter((c) => {
        if (sectorFilter !== "ALL" && c.sector !== sectorFilter) return false;
        if (countryFilter !== "ALL" && c.country !== countryFilter) return false;
        if (relFilter !== "ALL" && c.relationshipType !== relFilter) return false;
        if (onlyWatchlist && !watchlistIds.includes(c.id)) return false;
        if (q) {
          const blob =
            `${c.name} ${c.nameKr} ${c.sector} ${c.subSector} ${c.coreProduct} ${c.techTags.join(" ")} ${c.investors.join(" ")}`.toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "funding") {
          return (b.latestRoundAmountUsdM ?? -1) - (a.latestRoundAmountUsdM ?? -1);
        }
        return (b.latestFundingDate ?? "0000").localeCompare(a.latestFundingDate ?? "0000");
      });
  }, [companies, query, sectorFilter, countryFilter, relFilter, onlyWatchlist, watchlistIds, sortBy]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const res = parseUploadedCompaniesFile(buf, file.name, companies);
      if (res.added.length > 0) {
        addCompanies(res.added, `파일 업로드(${file.name}): ${res.added.length}개 기업 반영`);
      }
      const parts = [
        `${res.added.length}개 기업 신규 반영`,
        res.skippedDuplicates.length > 0
          ? `중복 제외 ${res.skippedDuplicates.length}건(${res.skippedDuplicates.join(", ")})`
          : null,
        res.errors.length > 0 ? `형식 오류 제외 ${res.errors.length}건(${res.errors[0]})` : null,
      ].filter(Boolean);
      setUploadMsg({
        type: res.added.length > 0 ? "ok" : "err",
        text: parts.join(" · "),
      });
    } catch (err) {
      setUploadMsg({
        type: "err",
        text: err instanceof Error ? err.message : "파일 파싱 중 오류가 발생했습니다.",
      });
    }
    e.target.value = "";
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setUploadMsg({ type: "err", text: "기업명을 입력해 주세요." });
      return;
    }
    if (companies.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setUploadMsg({
        type: "err",
        text: `중복 검사: '${trimmed}' 기업이 이미 데이터베이스에 존재합니다.`,
      });
      return;
    }
    const created: Company = {
      id: `cmp-user-${Date.now()}`,
      name: trimmed,
      nameKr: newNameKr.trim() || trimmed,
      country: newCountry.trim() || "미공개",
      hq: newCountry.trim() || "미공개",
      foundedYear: null,
      website: newWebsite.trim(),
      sector: newSector,
      subSector: "사용자 직접 등록",
      techTags: [newSector],
      relationshipType: "user_added",
      deepDive: false,
      coreProduct: newProduct.trim() || "추가 조사 필요",
      problemSolved: "사용자 등록 기업 — 상세 리서치 필요",
      businessModel: "미공개",
      targetCustomers: "미공개",
      disclosedCustomersPartners: "미공개",
      competitors: [],
      fundingStage: newStage,
      latestFundingDate: null,
      latestRoundAmount: null,
      latestRoundCurrency: null,
      latestRoundAmountUsdM: null,
      totalDisclosedFunding: null,
      totalFundingCurrency: null,
      totalDisclosedFundingUsdM: null,
      disclosedValuation: null,
      disclosedValuationUsdM: null,
      investors: [],
      publicFinancials: {
        isPublic: false,
        revenue: null,
        revenueYear: null,
        profitability: null,
        note: "사용자 등록 기업 — 재무 정보 미확인",
      },
      techAdvantageEvidence: [],
      keyRisks: ["공식 출처 및 기술 검증 추가 필요"],
      cvcSynergyNotes: "CVC Synergy 메뉴에서 계열사 연계 가설을 검토하세요.",
      commercializationStage: "미확인",
      performanceMetrics: { throughputPph: "N/A", maxPayload: "N/A", deploymentScale: "N/A" },
      sourceIds: [],
      latestSourceDate: null,
      verifiedDate: "2026-12-16",
      dataReliability: "User Input",
      missingInfo: ["공식 출처 URL 등록 필요", "투자 이력·재무·고객사 검증 필요"],
      evaluationScores: {
        techCompetitiveness: { score: null, rationale: "미평가 (사용자 등록)" },
        marketGrowth: { score: null, rationale: "미평가 (사용자 등록)" },
        commercialization: { score: null, rationale: "미평가 (사용자 등록)" },
        cvcSynergy: { score: null, rationale: "미평가 (사용자 등록)" },
        financialHealth: { score: null, rationale: "미평가 (사용자 등록)" },
        teamExecution: { score: null, rationale: "미평가 (사용자 등록)" },
      },
      isUserAdded: true,
    };
    addCompanies([created], `사용자 직접 등록: ${created.name}`);
    setUploadMsg({ type: "ok", text: `'${created.name}' 기업이 신규 등록되었습니다 (출처 미연결 상태).` });
    setNewName("");
    setNewNameKr("");
    setNewProduct("");
    setNewWebsite("");
    setShowAddForm(false);
  };

  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) {
      if (compareIds.length > 1) setCompareIds(compareIds.filter((x) => x !== id));
    } else if (compareIds.length < 4) {
      setCompareIds([...compareIds, id]);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <strong className="text-navy-900">오프라인 검증 DB 탐색 모드:</strong> 외부 실시간 웹 크롤링이 아닌, 구축된 실제 기업 데이터베이스({companies.length}사) 및 사용자가 추가/업로드한 CSV·Excel 데이터를 검색·필터링합니다.
      </div>

      {/* Controls Bar */}
      <div className="vl-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="기업명, 기술 키워드(Physical AI, 하역, NPU, 핵융합), 투자사 검색..."
              className="w-full rounded border border-slate-300 py-1.5 pl-9 pr-3 text-xs focus:border-tealaccent-600 focus:outline-none"
            />
          </div>

          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value as "ALL" | SectorName)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            aria-label="산업 분야 필터"
          >
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "전체 산업 분야" : s}
              </option>
            ))}
          </select>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            aria-label="국가 필터"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "전체 국가" : c}
              </option>
            ))}
          </select>

          <select
            value={relFilter}
            onChange={(e) => setRelFilter(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            aria-label="투자 구분 필터"
          >
            <option value="ALL">전체 구분</option>
            <option value="doosan_portfolio">두산 포트폴리오만</option>
            <option value="benchmark_peer">비교 기업만 (Peer)</option>
            <option value="user_added">사용자 추가 기업</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "recent" | "funding" | "name")}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            aria-label="정렬 기준"
          >
            <option value="recent">최신 투자일순</option>
            <option value="funding">최근 라운드 금액순(USD 환산)</option>
            <option value="name">기업명순 (A-Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setOnlyWatchlist(!onlyWatchlist)}
              className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 font-medium ${
                onlyWatchlist
                  ? "border-tealaccent-600 bg-tealaccent-50 text-tealaccent-700"
                  : "border-slate-300 bg-white text-slate-600"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" /> 관심 기업 ({watchlistIds.length})
            </button>
            <span className="text-slate-500">
              검색 결과 <strong className="text-navy-900">{filtered.length}</strong>개사 · 분석 후보{" "}
              <strong className="text-navy-900">{pipelineIds.length}</strong>개사
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5 text-tealaccent-600" />
              CSV / Excel 업로드
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1 rounded bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              <Plus className="h-3.5 w-3.5" /> 신규 기업 등록
            </button>
          </div>
        </div>

        {uploadMsg && (
          <div
            className={`flex items-center gap-2 rounded border px-3 py-2 text-xs ${
              uploadMsg.type === "ok"
                ? "border-tealaccent-600/30 bg-tealaccent-50 text-tealaccent-700"
                : "border-amber-300 bg-amber-50 text-amber-800"
            }`}
          >
            {uploadMsg.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{uploadMsg.text}</span>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleManualAdd}
            className="grid grid-cols-1 gap-3 rounded border border-slate-200 bg-slate-50 p-3.5 md:grid-cols-3"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="기업명 (영문/공식명) *"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={newNameKr}
              onChange={(e) => setNewNameKr(e.target.value)}
              placeholder="한글명 (선택)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <select
              value={newSector}
              onChange={(e) => setNewSector(e.target.value as SectorName)}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              {SECTORS.filter((s) => s !== "ALL").map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              placeholder="국가 (예: South Korea, USA)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={newStage}
              onChange={(e) => setNewStage(e.target.value)}
              placeholder="투자 단계 (예: Seed, Series A)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={newWebsite}
              onChange={(e) => setNewWebsite(e.target.value)}
              placeholder="공식 홈페이지 URL (선택)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={newProduct}
              onChange={(e) => setNewProduct(e.target.value)}
              placeholder="핵심 제품 및 기술 요약"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs md:col-span-2"
            />
            <button
              type="submit"
              className="rounded bg-tealaccent-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-tealaccent-600"
            >
              중복 검사 후 저장
            </button>
          </form>
        )}
      </div>

      {/* Results Table */}
      <div className="vl-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="vl-table w-full">
            <thead>
              <tr>
                <th>기업명 / 분야</th>
                <th>구분</th>
                <th>국가</th>
                <th>단계 / 발표일</th>
                <th>최신 라운드 (원통화 / USD)</th>
                <th>공개 기업가치</th>
                <th>출처</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    검색 조건과 일치하는 기업이 없습니다. 필터를 초기화하거나 신규 기업을 추가해 주세요.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const watched = watchlistIds.includes(c.id);
                  const inPipe = pipelineIds.includes(c.id);
                  const inComp = compareIds.includes(c.id);
                  return (
                    <tr key={c.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCompanyId(c.id);
                            setActiveTab("company");
                          }}
                          className="text-left font-semibold text-navy-900 hover:text-tealaccent-700 hover:underline"
                        >
                          {c.name}
                          <span className="ml-1.5 font-normal text-slate-500">({c.nameKr})</span>
                        </button>
                        {c.deepDive && (
                          <span className="ml-1.5 rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-medium text-white">
                            심층분석
                          </span>
                        )}
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {c.sector} · {c.subSector}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[10.5px] font-medium ${
                            c.relationshipType === "doosan_portfolio"
                              ? "bg-tealaccent-50 text-tealaccent-700 border border-tealaccent-600/20"
                              : c.relationshipType === "user_added"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {relationshipBadgeLabel(c.relationshipType)}
                        </span>
                      </td>
                      <td className="text-xs whitespace-nowrap">{c.country}</td>
                      <td className="text-xs whitespace-nowrap">
                        <div className="font-medium text-slate-800">{c.fundingStage}</div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {c.latestFundingDate ?? "일자 미공개"}
                        </div>
                      </td>
                      <td className="font-mono text-xs whitespace-nowrap">
                        <div className="font-medium text-navy-900">
                          {formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency)}
                        </div>
                        {c.latestRoundCurrency !== "USD" && c.latestRoundAmountUsdM !== null && (
                          <div className="text-[10.5px] text-slate-500">
                            ≈ {formatUsdMillions(c.latestRoundAmountUsdM)}
                          </div>
                        )}
                      </td>
                      <td className="font-mono text-xs whitespace-nowrap text-slate-700">
                        {formatUsdMillions(c.disclosedValuationUsdM)}
                      </td>
                      <td className="font-mono text-xs text-slate-600">
                        {c.sourceIds.length > 0 ? `${c.sourceIds.length}건` : "미연결"}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(c.id)}
                            title="관심 기업 토글"
                            className={`rounded border p-1 ${
                              watched
                                ? "border-tealaccent-600 bg-tealaccent-50 text-tealaccent-700"
                                : "border-slate-200 text-slate-400 hover:text-slate-700"
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePipeline(c.id)}
                            title="분석 후보 등록"
                            className={`rounded border p-1 ${
                              inPipe
                                ? "border-navy-900 bg-navy-900 text-white"
                                : "border-slate-200 text-slate-400 hover:text-slate-700"
                            }`}
                          >
                            <CheckSquare className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompare(c.id)}
                            className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${
                              inComp
                                ? "border-tealaccent-700 bg-tealaccent-700 text-white"
                                : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {inComp ? "비교중" : "+비교"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
