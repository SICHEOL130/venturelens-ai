"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, CheckCircle2, AlertTriangle, FileText } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { formatOriginalCurrency } from "@/lib/format";

const CHART_COLORS = ["#0F172A", "#0D7490", "#1E3A5F", "#0F766E", "#475569"];

export function OverviewView() {
  const {
    companies,
    rounds,
    sources,
    news,
    reports,
    dataQuality,
    setActiveTab,
    setSelectedCompanyId,
  } = useVentureLens();

  const portfolioCompanies = useMemo(
    () => companies.filter((c) => c.relationshipType === "doosan_portfolio"),
    [companies]
  );

  const sectorDist = useMemo(() => {
    const map = new Map<string, { sector: string; total: number; portfolio: number }>();
    for (const c of companies) {
      const cur = map.get(c.sector) ?? { sector: c.sector, total: 0, portfolio: 0 };
      cur.total += 1;
      if (c.relationshipType === "doosan_portfolio") cur.portfolio += 1;
      map.set(c.sector, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [companies]);

  const countryDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of companies) {
      map.set(c.country, (map.get(c.country) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);
  }, [companies]);

  const stageDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of companies) {
      const bucket = c.fundingStage.includes("Public")
        ? "Public / Pre-Public"
        : c.fundingStage.includes("Seed") || c.fundingStage.includes("Pre-Series A")
        ? "Seed / Pre-A"
        : c.fundingStage.includes("Series A")
        ? "Series A"
        : c.fundingStage.includes("Series B")
        ? "Series B"
        : "Series C+ / Growth";
      map.set(bucket, (map.get(bucket) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([stage, count]) => ({ stage, count }));
  }, [companies]);

  const recentRounds = useMemo(
    () => [...rounds].sort((a, b) => b.announcedDate.localeCompare(a.announcedDate)).slice(0, 6),
    [rounds]
  );

  const deepDiveCount = companies.filter((c) => c.deepDive).length;

  return (
    <div className="space-y-6">
      {/* Top Disclosure Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <div>
          <span className="font-semibold text-navy-900">
            VentureLens AI · CVC 딥테크 리서치 현황
          </span>
          <span className="mx-2 text-slate-300">|</span>
          모든 지표는 현재 로드된 실제 검증 데이터베이스({companies.length}개 기업 ·{" "}
          {rounds.length}개 라운드 · {sources.length}개 출처)에서 실시간 집계됩니다.
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("sourcing")}
            className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-navy-900 hover:bg-slate-100"
          >
            기업 추가 / CSV 업로드
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("memo")}
            className="rounded bg-navy-900 px-2.5 py-1 font-medium text-white hover:bg-navy-800"
          >
            투자 검토서 생성
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="vl-card p-4">
          <div className="text-[11px] font-medium text-slate-500">전체 분석 대상 기업</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-navy-900">
              {companies.length}
            </span>
            <span className="text-xs text-slate-500">개사 (심층 {deepDiveCount}사)</span>
          </div>
          <div className="mt-2 text-[11px] text-tealaccent-700">
            포트폴리오 {portfolioCompanies.length} · 비교 {companies.length - portfolioCompanies.length}
          </div>
        </div>

        <div className="vl-card p-4">
          <div className="text-[11px] font-medium text-slate-500">실제 투자 포트폴리오 (공개)</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-tealaccent-700">
              {portfolioCompanies.length}
            </span>
            <span className="text-xs text-slate-500">개사 확인</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">두산인베스트먼트 공개 기준</div>
        </div>

        <div className="vl-card p-4">
          <div className="text-[11px] font-medium text-slate-500">출처 등록 / 교차검증 출처 보유</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-navy-900">
              {dataQuality.companyCrossVerifiedRatePct}%
            </span>
            <span className="text-xs text-slate-500">
              (등록 {dataQuality.sourceCoveragePct}% · {sources.length}건)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            원문URL {dataQuality.directOriginalUrlRatePct}% · 교차출처 {dataQuality.verifiedSourceRatePct}% · 충돌 {dataQuality.numericConflictCount}건
          </div>
        </div>

        <div className="vl-card p-4">
          <div className="text-[11px] font-medium text-slate-500">핵심 항목 완성도</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-navy-900">
              {dataQuality.coreFieldCompletenessPct}%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-amber-700">
            비상장 매출·밸류 미공개 N/A 유지
          </div>
        </div>

        <div className="vl-card p-4 col-span-2 lg:col-span-1">
          <div className="text-[11px] font-medium text-slate-500">작성 리포트 / 뉴스</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-navy-900">
              {reports.length}
            </span>
            <span className="text-xs text-slate-500">리포트 · {news.length} 뉴스</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">동적 HTML/MD/PDF 출력</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="vl-card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-navy-900">
                5대 딥테크 산업별 기업 분포 (전체 vs 두산 포트폴리오)
              </h2>
              <p className="text-xs text-slate-500">
                Physical AI · 로보틱스 · 산업 자동화 중심 깊이 확보
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("industry")}
              className="flex items-center gap-1 text-xs font-medium text-tealaccent-700 hover:underline"
            >
              Industry Map <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorDist} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="sector" tick={{ fontSize: 11, fill: "#334155" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: "1px solid #CBD5E1",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="total" name="전체 기업 수" fill="#0F172A" radius={[3, 3, 0, 0]} />
                <Bar
                  dataKey="portfolio"
                  name="두산 포트폴리오"
                  fill="#0D7490"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vl-card p-4">
          <h2 className="text-sm font-semibold text-navy-900">국가 및 투자 단계별 분포</h2>
          <p className="mb-3 text-xs text-slate-500">실제 본사 소재지 및 최신 라운드 기준</p>
          <div className="space-y-2.5">
            {countryDist.map((item, idx) => {
              const pct = Math.round((item.count / companies.length) * 100);
              return (
                <div key={item.country} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.country}</span>
                    <span className="font-mono text-slate-600">
                      {item.count}사 ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-slate-200 pt-3">
            <div className="mb-2 text-[11px] font-semibold text-slate-600">투자 단계별 분포</div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageDist} layout="vertical" margin={{ top: 0, right: 12, left: 6, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="stage"
                    width={106}
                    tick={{ fontSize: 10.5, fill: "#334155" }}
                  />
                  <Tooltip contentStyle={{ fontSize: 11 }} />
                  <Bar dataKey="count" name="기업 수" radius={[0, 3, 3, 0]}>
                    {stageDist.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tables: Recent Funding & Data Completeness */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="vl-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-navy-900">
              최근 확인된 공개 투자 유치 소식
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("news")}
              className="text-xs font-medium text-tealaccent-700 hover:underline"
            >
              뉴스클리핑 전체 →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="vl-table w-full">
              <thead>
                <tr>
                  <th>발표일</th>
                  <th>기업명</th>
                  <th>단계</th>
                  <th>원통화 금액</th>
                  <th>두산 참여</th>
                </tr>
              </thead>
              <tbody>
                {recentRounds.map((r) => (
                  <tr key={r.roundId}>
                    <td className="font-mono text-xs text-slate-500 whitespace-nowrap">
                      {r.announcedDate}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCompanyId(r.companyId);
                          setActiveTab("company");
                        }}
                        className="font-medium text-navy-900 hover:text-tealaccent-700 hover:underline text-left"
                      >
                        {r.companyName}
                      </button>
                    </td>
                    <td className="text-xs">{r.stage}</td>
                    <td className="font-mono text-xs font-medium">
                      {formatOriginalCurrency(r.amount, r.currency)}
                    </td>
                    <td>
                      {r.doosanParticipated ? (
                        <span className="inline-flex items-center gap-1 rounded bg-tealaccent-50 px-1.5 py-0.5 text-[11px] font-medium text-tealaccent-700">
                          <CheckCircle2 className="h-3 w-3" /> 참여
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">비교 기업</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="vl-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-navy-900">
              데이터 누락 현황 및 작성 보고서
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("sources")}
              className="text-xs font-medium text-tealaccent-700 hover:underline"
            >
              출처·품질 관리 →
            </button>
          </div>
          <div className="divide-y divide-slate-200 p-4 space-y-3">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                누락 항목 상위 기업 (미공개 정보 임의 추정 금지)
              </div>
              {dataQuality.companyMissingSummary
                .slice()
                .sort((a, b) => b.missingCount - a.missingCount)
                .slice(0, 4)
                .map((m) => (
                  <div
                    key={m.companyId}
                    className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-navy-900">{m.companyName}</span>
                      <span className="ml-2 text-[11px] text-slate-500">
                        누락: {m.missingFields.slice(0, 3).join(", ")}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {m.completenessPct}%
                    </span>
                  </div>
                ))}
            </div>

            <div className="pt-3">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-tealaccent-600" />
                  생성된 투자 검토서 및 리포트 ({reports.length}건)
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("reports")}
                  className="text-[11px] font-medium text-tealaccent-700 hover:underline"
                >
                  리포트 센터 →
                </button>
              </div>
              {reports.length === 0 ? (
                <div className="rounded border border-dashed border-slate-300 px-3 py-3 text-xs text-slate-500">
                  아직 세션에서 생성된 동적 보고서가 없습니다. Investment Memo 또는 Reports 탭에서 즉시 생성할 수 있습니다.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {reports.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded border border-slate-200 px-3 py-1.5 text-xs"
                    >
                      <span className="truncate font-medium text-navy-900">{r.title}</span>
                      <span className="font-mono text-[10px] text-slate-500">{r.asOfDate}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
