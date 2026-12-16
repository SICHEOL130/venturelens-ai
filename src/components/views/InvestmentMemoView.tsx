"use client";

import React, { useMemo, useState } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { generateInvestmentMemo } from "@/lib/memo-report-generator";

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function InvestmentMemoView() {
  const {
    companies,
    rounds,
    sources,
    affiliates,
    weights,
    selectedCompanyId,
    setSelectedCompanyId,
    addReport,
  } = useVentureLens();

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const company = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];

  const memo = useMemo(
    () => generateInvestmentMemo(company, companies, rounds, sources, affiliates, weights),
    [company, companies, rounds, sources, affiliates, weights]
  );

  const handleSaveToCenter = () => {
    addReport(memo);
    setSavedNotice(`'${memo.title}'이(가) Reports 센터에 저장되었습니다.`);
  };

  return (
    <div className="space-y-5">
      <div className="vl-card flex flex-wrap items-center justify-between gap-3 p-4 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-navy-900">투자 검토서 대상 기업:</span>
          <select
            value={company.id}
            onChange={(e) => {
              setSelectedCompanyId(e.target.value);
              setSavedNotice(null);
            }}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.sector})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSaveToCenter}
            className="inline-flex items-center gap-1 rounded border border-tealaccent-600 bg-tealaccent-50 px-3 py-1.5 text-xs font-semibold text-tealaccent-700 hover:bg-tealaccent-700 hover:text-white"
          >
            <FileText className="h-3.5 w-3.5" /> 리포트 센터에 보관
          </button>
          <button
            type="button"
            onClick={() =>
              downloadText(
                memo.markdown,
                `Investment_Memo_${company.name.replace(/\s+/g, "_")}.md`,
                "text/markdown;charset=utf-8"
              )
            }
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Markdown 저장
          </button>
          <button
            type="button"
            onClick={() =>
              downloadText(
                memo.html,
                `Investment_Memo_${company.name.replace(/\s+/g, "_")}.html`,
                "text/html;charset=utf-8"
              )
            }
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> HTML 저장
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Printer className="h-3.5 w-3.5" /> PDF 인쇄
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded border border-tealaccent-600/30 bg-tealaccent-50 px-4 py-2 text-xs text-tealaccent-700 no-print">
          {savedNotice}
        </div>
      )}

      {/* 14-Section Live Preview */}
      <div className="vl-card p-6">
        <div className="mb-4 border-b border-slate-200 pb-3">
          <div className="font-mono text-[11px] font-semibold text-tealaccent-700">
            14-SECTION DYNAMIC INVESTMENT MEMO · SOURCE COUNT: {memo.sourceIds.length}
          </div>
          <h2 className="mt-1 text-xl font-bold text-navy-900">{memo.title}</h2>
          <p className="mt-1 text-xs text-slate-500">
            현재 데이터베이스 및 평가 가중치 변경 시 본 14개 섹션 내용이 즉시 동기화됩니다. 미공개 항목은 임의 보완하지 않고 실사 질문으로 분리합니다.
          </p>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-xs leading-7 text-slate-800">
          {memo.markdown}
        </pre>
      </div>
    </div>
  );
}
