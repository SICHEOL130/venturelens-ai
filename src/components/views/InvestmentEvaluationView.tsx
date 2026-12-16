"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import {
  DEFAULT_WEIGHTS,
  EVALUATION_CRITERIA_META,
  evaluateCompany,
  runWeightSensitivityAnalysis,
  validateWeights,
} from "@/lib/evaluation";
import { EvaluationKey } from "@/lib/types";

export function InvestmentEvaluationView() {
  const { companies, weights, setWeights, updateCompanyScore } = useVentureLens();
  const [editCompanyId, setEditCompanyId] = useState(companies[0]?.id ?? "cmp-contoro");

  const weightCheck = useMemo(() => validateWeights(weights), [weights]);

  const evaluatedList = useMemo(() => {
    return companies
      .map((c) => evaluateCompany(c, weights))
      .sort((a, b) => {
        const aq = a.evidenceCoveragePct >= 60 ? 1 : 0;
        const bq = b.evidenceCoveragePct >= 60 ? 1 : 0;
        if (aq !== bq) return bq - aq;
        return (b.weightedScoreObserved ?? -1) - (a.weightedScoreObserved ?? -1);
      });
  }, [companies, weights]);

  const sensitivity = useMemo(() => runWeightSensitivityAnalysis(companies), [companies]);
  const editCompany = companies.find((c) => c.id === editCompanyId) ?? companies[0];

  const handleWeightChange = (key: EvaluationKey, val: number) => {
    setWeights({ ...weights, [key]: Number.isFinite(val) ? val : 0 });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <strong className="text-navy-900">개인 연구용 평가 프레임워크 고지:</strong> 본 평가 모델은 두산인베스트먼트의 실제 내부 투자심사 기준이 아닙니다. 데이터가 부족한 항목에는 임의의 중간 점수(예: 3점)를 부여하지 않고 <strong>N/A로 제외</strong>한 뒤, <strong>확인 가능 항목 가중평균</strong>과 <strong>근거 확보율(%)</strong>을 반드시 분리 표기합니다.
      </div>

      {/* Weight Controls */}
      <div className="vl-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              평가 항목별 가중치 설정 (합계 100% 필수 검증)
            </h2>
            <p className="text-xs text-slate-500">
              가중치를 변경하면 전체 기업 순위와 평가 점수가 즉시 재계산됩니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded px-2.5 py-1 font-mono text-xs font-semibold ${
                weightCheck.valid
                  ? "bg-tealaccent-50 text-tealaccent-700"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              합계: {Number.isFinite(weightCheck.sum) ? `${weightCheck.sum}%` : "오류"}
            </span>
            <button
              type="button"
              onClick={() => setWeights(DEFAULT_WEIGHTS)}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" /> 기본 가중치 복원
            </button>
          </div>
        </div>

        {!weightCheck.valid && (
          <div className="flex items-center gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{weightCheck.message}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          {EVALUATION_CRITERIA_META.map((m) => (
            <label
              key={m.key}
              className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs"
            >
              <div className="font-semibold text-navy-900">{m.label}</div>
              <div className="text-[10px] text-slate-500">{m.labelEn}</div>
              <div className="mt-1.5 flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights[m.key]}
                  onChange={(e) => handleWeightChange(m.key, Number(e.target.value))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-semibold"
                />
                <span className="text-slate-500">%</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Score Editor for Selected Company */}
      <div className="vl-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-navy-900">개별 기업 점수 및 근거 수정 (1~5점 또는 N/A)</h3>
          <select
            value={editCompany.id}
            onChange={(e) => setEditCompanyId(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.sector})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {EVALUATION_CRITERIA_META.map((m) => {
            const cur = editCompany.evaluationScores[m.key];
            return (
              <div key={m.key} className="rounded border border-slate-200 p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-navy-900">{m.label}</span>
                  <select
                    value={cur.score === null ? "NA" : String(cur.score)}
                    onChange={(e) =>
                      updateCompanyScore(
                        editCompany.id,
                        m.key,
                        e.target.value === "NA" ? null : Number(e.target.value),
                        cur.rationale
                      )
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-xs"
                  >
                    <option value="NA">N/A (미공개)</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}점
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] leading-snug text-slate-600">{cur.rationale}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Evaluated Ranking Table */}
      <div className="vl-card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-bold text-navy-900">
            전체 기업 평가 결과 (근거 확보율 60% 미만 기업은 상위 랭킹에서 자동 분리)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="vl-table w-full">
            <thead>
              <tr>
                <th>순위</th>
                <th>기업명</th>
                <th>분야</th>
                <th>확인 항목 가중점수</th>
                <th>근거 확보율</th>
                <th>평가 상태</th>
                <th>누락(N/A) 및 유의사항</th>
              </tr>
            </thead>
            <tbody>
              {evaluatedList.map((e, idx) => (
                <tr key={e.companyId}>
                  <td className="font-mono text-xs text-slate-500">{idx + 1}</td>
                  <td className="font-semibold text-navy-900">{e.companyName}</td>
                  <td className="text-xs">{e.sector}</td>
                  <td className="font-mono text-xs font-bold text-tealaccent-700">
                    {e.weightedScoreObserved !== null ? `${e.weightedScoreObserved.toFixed(2)} / 5.00` : "N/A"}
                  </td>
                  <td className="font-mono text-xs">
                    {e.evidenceCoveragePct}% ({e.scoredCount}/{e.totalCriteriaCount})
                  </td>
                  <td className="text-xs">{e.completionStatus}</td>
                  <td className="text-xs text-slate-600">
                    {e.cautionFlag ?? "전 항목 근거 확보 완료"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sensitivity Analysis */}
      <div className="vl-card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-bold text-navy-900">
            가중치 시나리오별 민감도 분석 (Top 5 순위 변화)
          </h3>
          <p className="text-xs text-slate-500">
            평가 기준 가중치(CVC 시너지 중시 vs 기술 원천력 중시 vs 상용화·재무 보수형)에 따른 상위 후보 변동을 비교합니다.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="vl-table w-full">
            <thead>
              <tr>
                <th>가중치 시나리오</th>
                <th>1위</th>
                <th>2위</th>
                <th>3위</th>
                <th>4위</th>
                <th>5위</th>
              </tr>
            </thead>
            <tbody>
              {sensitivity.map((s) => (
                <tr key={s.scenarioName}>
                  <td className="font-semibold text-navy-900 whitespace-nowrap">
                    {s.scenarioName}
                  </td>
                  {s.rankings.slice(0, 5).map((r) => (
                    <td key={r.companyId} className="text-xs">
                      <div className="font-medium text-navy-900">{r.companyName}</div>
                      <div className="font-mono text-[10.5px] text-tealaccent-700">
                        {r.score?.toFixed(2) ?? "N/A"}점 ({r.evidenceCoveragePct}%)
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
