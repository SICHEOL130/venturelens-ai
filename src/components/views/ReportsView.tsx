"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Plus, Printer } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { generateDynamicReport } from "@/lib/memo-report-generator";
import { GeneratedReport } from "@/lib/types";

const REPORT_TYPES: { id: GeneratedReport["type"]; label: string; desc: string }[] = [
  { id: "industry_trend", label: "산업 동향 보고서", desc: "밸류체인·시장규모·성장요인·리스크" },
  { id: "startup_comparison", label: "스타트업 비교 분석", desc: "Contoro·Pickle·Dexterity 동일 기준 비교" },
  { id: "company_deep_dive", label: "기업 심층 분석", desc: "선택 기업 상세 팩트·해석·출처" },
  { id: "investment_memo", label: "투자 검토서 (14섹션)", desc: "표준 CVC 투자 검토 초안" },
  { id: "cvc_synergy", label: "CVC 시너지 보고서", desc: "포트폴리오 × 계열사 매트릭스" },
  { id: "weekly_news", label: "주간 뉴스클리핑", desc: "사건 단위 병합 및 투자 시사점" },
  { id: "data_quality", label: "데이터 품질 보고서", desc: "출처 확보율·완성도·충돌 감사" },
];

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsView() {
  const {
    companies,
    rounds,
    sources,
    news,
    sectors,
    affiliates,
    reports,
    addReport,
    selectedCompanyId,
  } = useVentureLens();

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [targetSector, setTargetSector] = useState(sectors[0]?.name ?? "산업 자동화");

  const handleGenerate = (type: GeneratedReport["type"]) => {
    const generated = generateDynamicReport({
      type,
      companies,
      rounds,
      sources,
      news,
      sectors,
      affiliates,
      targetCompanyId: selectedCompanyId,
      targetSectorName: targetSector,
    });
    addReport(generated);
    setSelectedReportId(generated.id);
  };

  const activeReport =
    reports.find((r) => r.id === selectedReportId) ?? reports[0] ?? null;

  return (
    <div className="space-y-5">
      <div className="vl-card p-4 space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-navy-900">
              동적 산업분석 및 LP 보고서 생성 (7종 지원)
            </h2>
            <p className="text-xs text-slate-500">
              미리 고정된 텍스트가 아니라 현재 데이터베이스({companies.length}개 기업 · {news.length}건 뉴스 · {sources.length}건 출처)를 실시간 집계해 생성합니다.
            </p>
          </div>
          <select
            value={targetSector}
            onChange={(e) => setTargetSector(e.target.value as typeof targetSector)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            aria-label="산업 보고서 대상 섹터"
          >
            {sectors.map((s) => (
              <option key={s.id} value={s.name}>
                대상 섹터: {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.id}
              type="button"
              onClick={() => handleGenerate(rt.id)}
              className="flex flex-col items-start rounded border border-slate-200 bg-slate-50 p-2.5 text-left transition-colors hover:border-tealaccent-600 hover:bg-white"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
                <Plus className="h-3 w-3 text-tealaccent-600" /> {rt.label}
              </span>
              <span className="mt-1 text-[10.5px] leading-snug text-slate-500">{rt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        <div className="vl-card p-3 space-y-2 no-print">
          <div className="text-xs font-bold text-navy-900">
            생성 이력 ({reports.length}건)
          </div>
          {reports.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
              위 버튼을 눌러 첫 보고서를 생성해 주세요.
            </div>
          ) : (
            <div className="space-y-1.5">
              {reports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedReportId(r.id)}
                  className={`w-full rounded border p-2.5 text-left text-xs ${
                    activeReport?.id === r.id
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                  }`}
                >
                  <div className="font-semibold line-clamp-2">{r.title}</div>
                  <div className="mt-1 font-mono text-[10px] opacity-75">
                    {r.type} · {r.asOfDate}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="vl-card p-5 lg:col-span-3">
          {!activeReport ? (
            <div className="py-16 text-center text-xs text-slate-500">
              <FileSpreadsheet className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              상단 7종 보고서 버튼 중 하나를 선택하면 현재 데이터베이스를 반영한 보고서가 즉시 생성됩니다.
            </div>
          ) : (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-base font-bold text-navy-900">{activeReport.title}</h3>
                  <div className="font-mono text-[11px] text-slate-500">
                    기준일 {activeReport.asOfDate} · 연결 출처 {activeReport.sourceIds.length}건
                  </div>
                </div>
                <div className="flex gap-1.5 no-print">
                  <button
                    type="button"
                    onClick={() =>
                      downloadText(
                        activeReport.markdown,
                        `${activeReport.id}.md`,
                        "text/markdown;charset=utf-8"
                      )
                    }
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> MD
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadText(
                        activeReport.html,
                        `${activeReport.id}.html`,
                        "text/html;charset=utf-8"
                      )
                    }
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> HTML
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-navy-800"
                  >
                    <Printer className="h-3.5 w-3.5" /> PDF 인쇄
                  </button>
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-7 text-slate-800">
                {activeReport.markdown}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
