"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Calculator } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { calculateFinancialMetrics } from "@/lib/financials";
import { FinancialScenarioInput } from "@/lib/types";

export function FinancialAnalysisView() {
  const { scenarios } = useVentureLens();
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const [input, setInput] = useState<FinancialScenarioInput>(scenarios[0]);

  const output = useMemo(() => calculateFinancialMetrics(input), [input]);

  const applyPreset = (id: string) => {
    const found = scenarios.find((s) => s.id === id);
    if (found) {
      setSelectedId(id);
      setInput({ ...found });
    }
  };

  const updateNum = (field: keyof FinancialScenarioInput, val: string) => {
    const parsed = Number(val);
    setInput((prev) => ({ ...prev, [field]: Number.isNaN(parsed) ? -1 : parsed }));
  };

  return (
    <div className="space-y-5">
      {/* Real Public Data vs Hypothetical Scenario Separation */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="vl-card border-l-4 border-l-tealaccent-700 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-tealaccent-700">
            ACTUAL PUBLIC FINANCIAL BENCHMARK (SEC 공시)
          </div>
          <h2 className="mt-1 text-sm font-bold text-navy-900">
            Symbotic Inc. (NASDAQ: SYM) — 물류 자동화 상장 피어
          </h2>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded bg-slate-50 p-2">
              <div className="text-[10px] text-slate-500">FY2025 매출</div>
              <div className="font-bold text-navy-900">$2.25B</div>
              <div className="text-[10px] text-tealaccent-700">+25.7% YoY</div>
            </div>
            <div className="rounded bg-slate-50 p-2">
              <div className="text-[10px] text-slate-500">FY2026 매출</div>
              <div className="font-bold text-navy-900">$2.80B</div>
              <div className="text-[10px] text-tealaccent-700">첫 GAAP 흑자</div>
            </div>
            <div className="rounded bg-slate-50 p-2">
              <div className="text-[10px] text-slate-500">비상장 19개사</div>
              <div className="font-bold text-slate-500">미공개 (N/A)</div>
              <div className="text-[10px] text-slate-400">임의 추정 금지</div>
            </div>
          </div>
        </div>

        <div className="vl-card border-l-4 border-l-amber-500 bg-amber-50/30 p-4 text-xs text-slate-700">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            SCENARIO MODE (가상 재무 시뮬레이션 전용)
          </div>
          <p className="mt-1.5 leading-relaxed">
            비상장 딥테크 스타트업의 실제 재무제표가 공개되지 않은 경우 가상의 매출이나 현금을 실제 기업 정보처럼 표시하지 않습니다. 아래 계산기는 사용자가 직접 기준·낙관·비관 가정을 입력해 <strong>Runway, BEP, 지분 희석, MOIC, IRR</strong>의 수식과 민감도를 검증하는 시뮬레이션 도구입니다.
          </p>
        </div>
      </div>

      {/* Scenario Presets & Editable Inputs */}
      <div className="vl-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-tealaccent-600" />
            <h3 className="text-sm font-bold text-navy-900">시나리오 입력값 설정 (단위: USD)</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applyPreset(s.id)}
                className={`rounded border px-2.5 py-1 text-xs font-medium ${
                  selectedId === s.id
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {s.id === "scen-base"
                  ? "기준 (Base)"
                  : s.id === "scen-bull"
                  ? "낙관 (Bull)"
                  : "비관 (Bear)"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["전기 매출 ($)", "priorRevenue"],
            ["당기 매출 ($)", "currentRevenue"],
            ["매출원가 COGS ($)", "cogs"],
            ["판관비 OpEx ($)", "operatingExpenses"],
            ["현금 보유액 ($)", "cashBalance"],
            ["월 총지출 Gross Burn ($)", "monthlyGrossBurn"],
            ["월 현금유입 ($)", "monthlyCashInflow"],
            ["연간 고정비 ($)", "fixedCostsAnnual"],
            ["변동비율 (0~0.99)", "variableCostRatio"],
            ["투자 금액 ($)", "investmentAmount"],
            ["Pre-Money 기업가치 ($)", "preMoneyValuation"],
            ["후속 희석률 (%)", "futureDilutionPct"],
            ["회수 기간 (년)", "exitYear"],
            ["Exit 예상 매출 ($)", "exitRevenue"],
            ["Exit EV/Revenue 배수", "exitEvRevenueMultiple"],
          ].map(([label, key]) => (
            <label key={key} className="text-xs">
              <span className="text-[11px] font-medium text-slate-600">{label}</span>
              <input
                type="number"
                step={key === "variableCostRatio" || key === "exitEvRevenueMultiple" ? "0.05" : "any"}
                value={input[key as keyof FinancialScenarioInput] as number}
                onChange={(e) => updateNum(key as keyof FinancialScenarioInput, e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
          ))}
        </div>

        {output.errors.length > 0 && (
          <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-1">
            {output.errors.map((err, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {err}
              </div>
            ))}
          </div>
        )}

        {output.warnings.length > 0 && (
          <div className="rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            {output.warnings.join(" · ")}
          </div>
        )}
      </div>

      {/* Calculated Outputs + Transparent Formula Table */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="vl-card p-4">
          <div className="text-[11px] text-slate-500">예상 MOIC (시뮬레이션)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-navy-900">
            {output.moic !== null ? `${output.moic.toFixed(2)}x` : "N/A"}
          </div>
          <div className="text-[11px] text-slate-500">
            회수 추정액: ${output.investorExitProceeds?.toLocaleString() ?? "N/A"}
          </div>
        </div>
        <div className="vl-card p-4">
          <div className="text-[11px] text-slate-500">연환산 IRR (시뮬레이션)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-tealaccent-700">
            {output.irrPct !== null ? `${output.irrPct.toFixed(2)}%` : "N/A"}
          </div>
          <div className="text-[11px] text-slate-500">보유 기간 {input.exitYear}년 가정</div>
        </div>
        <div className="vl-card p-4">
          <div className="text-[11px] text-slate-500">잔여 운영기간 (Runway)</div>
          <div className="mt-1 font-mono text-lg font-bold text-navy-900">
            {output.runwayMonths !== null ? `${output.runwayMonths}개월` : "흑자/무소진"}
          </div>
          <div className="text-[11px] text-slate-500">
            월 Net Burn: ${output.monthlyNetBurn.toLocaleString()}
          </div>
        </div>
        <div className="vl-card p-4">
          <div className="text-[11px] text-slate-500">손익분기 매출 (BEP)</div>
          <div className="mt-1 font-mono text-lg font-bold text-navy-900">
            {output.breakEvenRevenue !== null
              ? `$${output.breakEvenRevenue.toLocaleString()}`
              : "N/A"}
          </div>
          <div className="text-[11px] text-slate-500">
            매출총이익률: {output.grossMarginPct ?? "N/A"}%
          </div>
        </div>
      </div>

      <div className="vl-card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-bold text-navy-900">계산 공식 및 결과 명세 (Transparent Formulas)</h3>
        </div>
        <table className="vl-table w-full">
          <thead>
            <tr>
              <th>재무 지표</th>
              <th>적용 계산식</th>
              <th>산출 결과</th>
            </tr>
          </thead>
          <tbody>
            {output.formulas.map((f) => (
              <tr key={f.metric}>
                <td className="font-medium text-navy-900">{f.metric}</td>
                <td className="font-mono text-xs text-slate-600">{f.formula}</td>
                <td className="font-mono text-xs font-semibold text-tealaccent-700">
                  {f.valueLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
