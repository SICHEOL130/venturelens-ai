"use client";

import React from "react";
import { ExternalLink, FileText, Briefcase, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { evaluateCompany } from "@/lib/evaluation";
import { formatOriginalCurrency, formatUsdMillions, relationshipBadgeLabel } from "@/lib/format";

export function CompanyAnalysisView() {
  const {
    companies,
    rounds,
    sources,
    weights,
    selectedCompanyId,
    setSelectedCompanyId,
    setActiveTab,
  } = useVentureLens();

  const company = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];
  const compRounds = rounds.filter((r) => r.companyId === company.id);
  const compSources = sources.filter((s) => company.sourceIds.includes(s.sourceId));
  const evalRes = evaluateCompany(company, weights);

  const deepDives = companies.filter((c) => c.deepDive);

  return (
    <div className="space-y-5">
      {/* Selector Header */}
      <div className="vl-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">심층 분석 5개사 바로가기:</span>
          {deepDives.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedCompanyId(d.id)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                company.id === d.id
                  ? "bg-navy-900 text-white"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={company.id}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900"
            aria-label="전체 기업 선택"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.sector})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Document-style Research Dossier */}
      <article className="vl-card overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-tealaccent-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {relationshipBadgeLabel(company.relationshipType)}
                </span>
                <span className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] text-slate-700">
                  {company.sector} · {company.subSector}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  확인일: {company.verifiedDate} · 신뢰도: {company.dataReliability}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900">
                {company.name}{" "}
                <span className="text-base font-normal text-slate-500">({company.nameKr})</span>
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {company.hq} · 설립 {company.foundedYear ?? "미공개"} ·{" "}
                {company.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-tealaccent-700 hover:underline"
                  >
                    {company.website} <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  "공식 URL 미공개"
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("synergy")}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-100"
              >
                <Briefcase className="h-3.5 w-3.5 text-tealaccent-600" /> CVC 시너지 분석
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("memo")}
                className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
              >
                <FileText className="h-3.5 w-3.5" /> 투자 검토서 생성
              </button>
            </div>
          </div>

          {/* Summary Metrics */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="text-[11px] text-slate-500">최신 라운드 ({company.fundingStage})</div>
              <div className="mt-1 font-mono text-sm font-bold text-navy-900">
                {formatOriginalCurrency(company.latestRoundAmount, company.latestRoundCurrency)}
              </div>
              <div className="text-[10.5px] text-slate-400">
                {company.latestFundingDate ?? "발표일 미공개"}
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="text-[11px] text-slate-500">누적 공개 투자금 / 기업가치</div>
              <div className="mt-1 font-mono text-sm font-bold text-navy-900">
                {formatOriginalCurrency(company.totalDisclosedFunding, company.totalFundingCurrency)}
              </div>
              <div className="text-[10.5px] text-slate-500">
                밸류: {formatUsdMillions(company.disclosedValuationUsdM)}
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="text-[11px] text-slate-500">연구 평가 (확인 항목 기준)</div>
              <div className="mt-1 font-mono text-sm font-bold text-tealaccent-700">
                {evalRes.weightedScoreObserved ?? "N/A"} / 5.00
              </div>
              <div className="text-[10.5px] text-slate-500">
                근거 확보율 {evalRes.evidenceCoveragePct}% ({evalRes.scoredCount}/6)
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="text-[11px] text-slate-500">공개 재무 여부</div>
              <div className="mt-1 text-xs font-semibold text-navy-900">
                {company.publicFinancials.isPublic ? "상장사 (공시 확인)" : "비상장 (미공개)"}
              </div>
              <div className="text-[10.5px] text-slate-500 truncate">
                {company.publicFinancials.revenue
                  ? formatOriginalCurrency(company.publicFinancials.revenue, "USD")
                  : "매출 N/A"}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
          {/* Left 2 Columns: Research Narrative */}
          <div className="space-y-5 lg:col-span-2">
            <section>
              <h3 className="border-l-2 border-tealaccent-600 pl-2.5 text-sm font-bold text-navy-900">
                1. Executive Summary 및 핵심 기술 · 제품
              </h3>
              <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
                <p>
                  <strong className="text-navy-900">핵심 제품:</strong> {company.coreProduct}
                </p>
                <p>
                  <strong className="text-navy-900">해결하려는 산업 문제:</strong>{" "}
                  {company.problemSolved}
                </p>
                <p>
                  <strong className="text-navy-900">사업모델 및 목표 고객:</strong>{" "}
                  {company.businessModel} / {company.targetCustomers}
                </p>
                <p>
                  <strong className="text-navy-900">상용화 현황 및 고객/파트너:</strong>{" "}
                  {company.commercializationStage} ({company.disclosedCustomersPartners})
                </p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {company.techTags.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </section>

            {/* Fact vs Analyst Interpretation Separation */}
            <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-md border border-tealaccent-600/30 bg-tealaccent-50/40 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-tealaccent-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> 확인된 공개 사실 (Verified Facts)
                </div>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                  {(company.deepDiveAnalysis?.facts ?? company.techAdvantageEvidence).map(
                    (f, idx) => (
                      <li key={idx}>{f}</li>
                    )
                  )}
                </ul>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs font-bold text-navy-900">
                  분석자 해석 및 검토 관점 (Analyst Interpretation)
                </div>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                  {(
                    company.deepDiveAnalysis?.analystInterpretations ?? [
                      company.cvcSynergyNotes,
                      `주요 경쟁사(${company.competitors.join(", ") || "추가 확인"}) 대비 차별적 고객 레퍼런스 및 단위 경제성 검증이 핵심입니다.`,
                    ]
                  ).map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Funding History */}
            <section>
              <h3 className="border-l-2 border-tealaccent-600 pl-2.5 text-sm font-bold text-navy-900">
                2. 투자 유치 이력 및 공개 재무 정보
              </h3>
              <div className="mt-2.5 overflow-x-auto rounded border border-slate-200">
                <table className="vl-table w-full">
                  <thead>
                    <tr>
                      <th>발표일</th>
                      <th>라운드</th>
                      <th>금액 (원통화)</th>
                      <th>공개 기업가치</th>
                      <th>참여 투자사</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compRounds.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-xs text-slate-500">
                          별도 라운드 이력 미등록 — {company.fundingStage} (공개 재무/투자 상세 추가 확인 필요)
                        </td>
                      </tr>
                    ) : (
                      compRounds.map((r) => (
                        <tr key={r.roundId}>
                          <td className="font-mono text-xs">{r.announcedDate}</td>
                          <td className="text-xs font-medium">{r.stage}</td>
                          <td className="font-mono text-xs font-semibold">
                            {formatOriginalCurrency(r.amount, r.currency)}
                          </td>
                          <td className="font-mono text-xs">
                            {formatUsdMillions(r.postValuationUsdM)}
                          </td>
                          <td className="text-xs">{r.investors.join(", ")}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                <strong className="text-navy-900">공개 재무 상태:</strong>{" "}
                {company.publicFinancials.note}
              </p>
            </section>
          </div>

          {/* Right Column: Risks, Missing DD Items, Sources */}
          <div className="space-y-4">
            <div className="rounded-md border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" /> 주요 사업 리스크
              </div>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                {company.keyRisks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-4">
              <div className="text-xs font-bold text-navy-900">
                추가 검증·실사(DD)가 필요한 항목 ({company.missingInfo.length}건)
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600">
                {company.missingInfo.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold text-navy-900">
                연결된 출처 목록 ({compSources.length}건)
              </div>
              <div className="mt-2 space-y-2">
                {compSources.length === 0 ? (
                  <div className="text-xs text-amber-700">연결된 출처 없음 — 출처 보강 필요</div>
                ) : (
                  compSources.map((s) => (
                    <div
                      key={s.sourceId}
                      className="rounded border border-slate-200 bg-white p-2.5 text-[11px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-tealaccent-700">
                          {s.sourceId}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {s.sourceType === "third_party_media"
                            ? "제3자 보도"
                            : s.sourceType === "regulatory_filing"
                            ? "공식 공시"
                            : "공식 발표"}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-navy-900">{s.title}</div>
                      <div className="mt-0.5 text-slate-500">
                        {s.publisher} · 발표 {s.publishedDate} · 확인 {s.verifiedDate}
                      </div>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-0.5 text-tealaccent-700 hover:underline"
                      >
                        원문 링크 <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
