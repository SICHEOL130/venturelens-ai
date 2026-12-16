"use client";

import React from "react";
import { useVentureLens } from "@/context/VentureLensContext";
import { evaluateCompany } from "@/lib/evaluation";
import { formatOriginalCurrency, formatUsdMillions, relationshipBadgeLabel } from "@/lib/format";

export function CompetitorAnalysisView() {
  const { companies, compareIds, setCompareIds, weights, dataQuality } = useVentureLens();

  const selected = compareIds
    .map((id) => companies.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const toggleCompany = (id: string) => {
    if (compareIds.includes(id)) {
      if (compareIds.length > 2) setCompareIds(compareIds.filter((x) => x !== id));
    } else if (compareIds.length < 4) {
      setCompareIds([...compareIds, id]);
    }
  };

  const setWarehousePreset = () => {
    setCompareIds(["cmp-contoro", "cmp-pickle", "cmp-dexterity"]);
  };

  const setPhysicalAiPreset = () => {
    setCompareIds(["cmp-amilabs", "cmp-pi", "cmp-skild", "cmp-roai"]);
  };

  return (
    <div className="space-y-5">
      <div className="vl-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              복수 기업 동일 기준 경쟁사 비교 ({selected.length}/4 선택)
            </h2>
            <p className="text-xs text-slate-500">
              투자 금액만으로 기업의 기술력·성장 가능성을 평가하지 않으며, 동일 기준 성능 지표가 미공개일 경우 비교 불가로 명시합니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={setWarehousePreset}
              className="rounded bg-navy-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-navy-800"
            >
              핵심 사례: Contoro · Pickle · Dexterity
            </button>
            <button
              type="button"
              onClick={setPhysicalAiPreset}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Physical AI 4사 비교
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
          {companies.map((c) => {
            const active = compareIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCompany(c.id)}
                className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "border-tealaccent-700 bg-tealaccent-700 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {active ? "✓ " : "+ "}
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="vl-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="vl-table w-full">
            <thead>
              <tr>
                <th className="w-40">비교 항목</th>
                {selected.map((c) => (
                  <th key={c.id} className="min-w-[220px]">
                    <div className="text-navy-900">{c.name}</div>
                    <div className="mt-0.5 text-[10px] font-normal normal-case text-slate-500">
                      {relationshipBadgeLabel(c.relationshipType)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">국가 / 설립연도</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    {c.hq} ({c.foundedYear ?? "미공개"})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">핵심 기술 · 분야</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    <div className="font-medium text-navy-900">{c.subSector}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {c.techTags.map((t) => (
                        <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">제품 및 서비스</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs leading-relaxed">
                    {c.coreProduct}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">해결하는 문제</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs leading-relaxed">
                    {c.problemSolved}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">목표 고객 · 공개 고객</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs leading-relaxed">
                    <div>{c.targetCustomers}</div>
                    <div className="mt-1 text-[11px] text-tealaccent-700">
                      {c.disclosedCustomersPartners}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">사업모델</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    {c.businessModel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">기술 차별성 (공개 근거)</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    <ul className="list-disc pl-3.5 space-y-1">
                      {c.techAdvantageEvidence.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">상용화 현황</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    {c.commercializationStage}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">공개 투자 유치 이력</td>
                {selected.map((c) => (
                  <td key={c.id} className="font-mono text-xs">
                    <div className="font-semibold text-navy-900">
                      {c.fundingStage}:{" "}
                      {formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      발표: {c.latestFundingDate ?? "미공개"} · 누적:{" "}
                      {formatOriginalCurrency(c.totalDisclosedFunding, c.totalFundingCurrency)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      공개 기업가치: {formatUsdMillions(c.disclosedValuationUsdM)}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">제품 성능 지표</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    <div>처리량(PPH): {c.performanceMetrics.throughputPph}</div>
                    <div>가반하중: {c.performanceMetrics.maxPayload}</div>
                    <div>배치 규모: {c.performanceMetrics.deploymentScale}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">공개 재무 정보</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs text-slate-600">
                    {c.publicFinancials.note}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">주요 리스크</td>
                {selected.map((c) => (
                  <td key={c.id} className="text-xs">
                    <ul className="list-disc pl-3.5 space-y-1 text-slate-700">
                      {c.keyRisks.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-semibold text-navy-900 bg-slate-50">자료 확보 수준 · 연구점수</td>
                {selected.map((c) => {
                  const ev = evaluateCompany(c, weights);
                  const dq = dataQuality.companyMissingSummary.find(
                    (x) => x.companyId === c.id
                  );
                  return (
                    <td key={c.id} className="font-mono text-xs">
                      <div className="font-semibold text-tealaccent-700">
                        연구점수: {ev.weightedScoreObserved ?? "N/A"} / 5.0
                      </div>
                      <div className="text-[11px] text-slate-600">
                        평가 근거: {ev.evidenceCoveragePct}% · 항목 완성도:{" "}
                        {dq?.completenessPct ?? 0}%
                      </div>
                      <div className="text-[10.5px] text-slate-400">
                        출처: {c.sourceIds.join(", ") || "없음"}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
