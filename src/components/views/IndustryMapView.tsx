"use client";

import React, { useState } from "react";
import { useVentureLens } from "@/context/VentureLensContext";

export function IndustryMapView() {
  const { sectors, companies, setSelectedCompanyId, setActiveTab } = useVentureLens();
  const [selectedSectorId, setSelectedSectorId] = useState(sectors[0]?.id ?? "sec-industrial-auto");

  // User-input TAM / SAM / SOM simulation (explicitly labeled as user assumption)
  const [tamUsdB, setTamUsdB] = useState(14.0);
  const [samSharePct, setSamSharePct] = useState(25);
  const [somSharePct, setSomSharePct] = useState(5);

  const sector = sectors.find((s) => s.id === selectedSectorId) ?? sectors[0];
  const samUsdB = Math.round(tamUsdB * (samSharePct / 100) * 100) / 100;
  const somUsdM = Math.round(samUsdB * (somSharePct / 100) * 1000 * 10) / 10;

  return (
    <div className="space-y-5">
      {/* Sector Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {sectors.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedSectorId(s.id)}
            className={`rounded border px-3 py-2 text-xs font-medium transition-colors ${
              s.id === sector.id
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {s.name}
            <span className="ml-1.5 opacity-75">
              ({companies.filter((c) => c.sector === s.name).length})
            </span>
          </button>
        ))}
      </div>

      {/* Sector Overview Card */}
      <div className="vl-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <span className="rounded bg-tealaccent-50 px-2 py-0.5 text-[10.5px] font-semibold text-tealaccent-700">
              {sector.priority}
            </span>
            <h2 className="mt-1 text-lg font-bold text-navy-900">
              {sector.name}{" "}
              <span className="text-sm font-normal text-slate-500">({sector.nameEn})</span>
            </h2>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div className="font-semibold text-navy-900">상용화 단계</div>
            <div>{sector.commercializationStage}</div>
          </div>
        </div>

        {/* Value Chain Visual */}
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600">
            산업 밸류체인 및 기업 포지셔닝 (클릭 시 기업 심층 분석 이동)
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {sector.valueChain.map((vc) => (
              <div
                key={vc.stage}
                className="rounded-md border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="text-xs font-bold text-navy-900">{vc.stage}</div>
                <p className="mt-1 text-[11.5px] text-slate-600">{vc.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {vc.companyIds.length === 0 ? (
                    <span className="text-[11px] text-slate-400">계열사/공급망 연계 축</span>
                  ) : (
                    vc.companyIds.map((cid) => {
                      const c = companies.find((x) => x.id === cid);
                      if (!c) return null;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            setSelectedCompanyId(cid);
                            setActiveTab("company");
                          }}
                          className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                            c.relationshipType === "doosan_portfolio"
                              ? "border-tealaccent-600 bg-tealaccent-50 text-tealaccent-700 hover:bg-tealaccent-600 hover:text-white"
                              : "border-slate-300 bg-white text-navy-900 hover:bg-navy-900 hover:text-white"
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Disclosed Market Size Table */}
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            공개 시장 규모 및 전망 (정의가 다른 통계 임의 합산 금지)
          </h3>
          {sector.marketSizes.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 px-4 py-3 text-xs text-slate-500">
              본 섹터에는 검증된 단일 기관 시장 규모 시계열이 아직 등록되지 않았습니다. 임의 추정치를 생성하지 않습니다.
            </div>
          ) : (
            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="vl-table w-full">
                <thead>
                  <tr>
                    <th>세부 시장</th>
                    <th>조사기관</th>
                    <th>기준연도 / 규모</th>
                    <th>전망연도 / 규모</th>
                    <th>CAGR / 성장률</th>
                    <th>지역 · 정의 · 출처</th>
                  </tr>
                </thead>
                <tbody>
                  {sector.marketSizes.map((m, idx) => (
                    <tr key={idx}>
                      <td className="font-medium text-navy-900">{m.segment}</td>
                      <td className="text-xs">{m.agency}</td>
                      <td className="font-mono text-xs">
                        {m.baseYear}년 / {m.baseValueUsdB ? `$${m.baseValueUsdB}B` : "대수 기준"}
                      </td>
                      <td className="font-mono text-xs">
                        {m.forecastYear ? `${m.forecastYear}년` : "N/A"} /{" "}
                        {m.forecastValueUsdB ? `$${m.forecastValueUsdB}B` : "N/A"}
                      </td>
                      <td className="font-mono text-xs font-semibold text-tealaccent-700">
                        {m.cagrPct ? `${m.cagrPct}%` : "N/A"}
                      </td>
                      <td className="text-xs text-slate-600">
                        [{m.region}] {m.definition}{" "}
                        <span className="font-mono text-tealaccent-700">[{m.sourceId}]</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Growth Drivers, Entry Barriers, Risks */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded border border-slate-200 p-3.5">
            <div className="text-xs font-bold text-tealaccent-700">시장 성장 요인</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {sector.growthDrivers.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
          <div className="rounded border border-slate-200 p-3.5">
            <div className="text-xs font-bold text-navy-900">시장 진입 장벽 · 공급망</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {sector.entryBarriers.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
            <div className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
              <strong>공급망:</strong> {sector.supplyChainStructure}
            </div>
          </div>
          <div className="rounded border border-amber-200 bg-amber-50/40 p-3.5">
            <div className="text-xs font-bold text-amber-900">산업별 주요 리스크</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {sector.keyRisks.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Explicit User-Input TAM / SAM / SOM Simulator */}
      <div className="vl-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-navy-900">
              TAM · SAM · SOM 시뮬레이터 (사용자 입력 가정 전용)
            </h3>
            <p className="text-xs text-slate-500">
              공식 발표 수치가 아닌, 기준 시장 규모(예: Interact Analysis 2030 모바일 로봇 $14.0B)에 사용자 가정을 적용한 시뮬레이션입니다.
            </p>
          </div>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10.5px] font-semibold text-amber-900">
            USER SIMULATION
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="text-xs">
            <span className="font-medium text-slate-700">TAM 기준 시장 규모 ($B)</span>
            <input
              type="number"
              min={0.1}
              step={0.5}
              value={tamUsdB}
              onChange={(e) => setTamUsdB(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
            />
          </label>
          <label className="text-xs">
            <span className="font-medium text-slate-700">SAM 유효 타겟 비중 (% of TAM)</span>
            <input
              type="number"
              min={1}
              max={100}
              value={samSharePct}
              onChange={(e) => setSamSharePct(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
            />
          </label>
          <label className="text-xs">
            <span className="font-medium text-slate-700">SOM 목표 점유율 (% of SAM)</span>
            <input
              type="number"
              min={0.1}
              max={100}
              step={0.5}
              value={somSharePct}
              onChange={(e) => setSomSharePct(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] text-slate-500">TAM (가정)</div>
            <div className="mt-1 font-mono text-lg font-bold text-navy-900">
              ${tamUsdB.toFixed(1)}B
            </div>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] text-slate-500">SAM ({samSharePct}%)</div>
            <div className="mt-1 font-mono text-lg font-bold text-tealaccent-700">
              ${samUsdB.toFixed(2)}B
            </div>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3">
            <div className="text-[11px] text-slate-500">SOM ({somSharePct}% of SAM)</div>
            <div className="mt-1 font-mono text-lg font-bold text-navy-900">
              ${somUsdM.toLocaleString()}M
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
