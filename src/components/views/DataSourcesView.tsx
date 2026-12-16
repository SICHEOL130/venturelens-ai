"use client";

import React, { useMemo, useState } from "react";
import { Download, ExternalLink, Plus, RotateCcw, ShieldCheck, AlertTriangle } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { companiesToCsv, companiesToXlsxArrayBuffer } from "@/lib/data-quality";
import { SourceType } from "@/lib/types";

export function DataSourcesView() {
  const {
    companies,
    sources,
    dataQuality,
    auditLogs,
    addSourceItem,
    resetToVerifiedSnapshot,
  } = useVentureLens();

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [url, setUrl] = useState("");
  const [publishedDate, setPublishedDate] = useState("2026-12-16");
  const [sourceType, setSourceType] = useState<SourceType>("third_party_media");
  const [facts, setFacts] = useState("");

  const filteredSources = useMemo(() => {
    return sources.filter((s) => {
      if (typeFilter === "OFFICIAL") {
        return ["official_company", "official_release", "official_posting", "regulatory_filing"].includes(
          s.sourceType
        );
      }
      if (typeFilter === "THIRD_PARTY") {
        return ["third_party_media", "research_report"].includes(s.sourceType);
      }
      if (typeFilter === "STALE") {
        return dataQuality.staleSourceIds.includes(s.sourceId);
      }
      return true;
    });
  }, [sources, typeFilter, dataQuality.staleSourceIds]);

  const handleDownloadCsv = () => {
    const csv = companiesToCsv(companies);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = "venturelens_companies_verified.csv";
    a.click();
    URL.revokeObjectURL(dlUrl);
  };

  const handleDownloadXlsx = () => {
    const buf = companiesToXlsxArrayBuffer(companies, sources);
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = "venturelens_database_export.xlsx";
    a.click();
    URL.revokeObjectURL(dlUrl);
  };

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    addSourceItem({
      sourceId: `SRC-U${sources.length + 1}`,
      title: title.trim(),
      publisher: publisher.trim() || "사용자 등록 출처",
      url: url.trim(),
      publishedDate,
      verifiedDate: "2026-12-16",
      supportedFacts: facts.trim() || "사용자 추가 사실 근거",
      sourceType,
      reliability: "Unverified",
      // Offline demo cannot live-ping external URLs -> mark unverified honestly
      verificationStatus: "unverified_offline",
      companyIds: [],
    });
    setTitle("");
    setPublisher("");
    setUrl("");
    setFacts("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <strong className="text-navy-900">출처 등록률과 외부 사실 검증 정확도 구분 원칙:</strong> 출처 ID 등록({dataQuality.sourceCoveragePct}%)만으로 사실 검증 완료를 의미하지 않습니다. 개별 원문·공시 URL 비율(<strong>{dataQuality.directOriginalUrlRatePct}%</strong>)과 교차검증 상태로 등록된 출처를 보유한 기업 비율(<strong>{dataQuality.companyCrossVerifiedRatePct}%</strong>)을 분리 집계하며, 이 비율은 기업 프로필 내 모든 개별 사실의 100% 검증 정확도를 의미하지 않습니다. 홈페이지·아카이브 자료({dataQuality.homepageOrArchiveSourceCount}건), 단독 출처 및 오프라인 신규 링크는 교차검증에서 제외합니다.
      </div>

      {/* Data Quality Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">출처 ID 등록률</div>
          <div className="mt-1 font-mono text-xl font-bold text-navy-900">
            {dataQuality.sourceCoveragePct}%
          </div>
        </div>
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">개별 원문 URL 비율</div>
          <div className="mt-1 font-mono text-xl font-bold text-tealaccent-700">
            {dataQuality.directOriginalUrlRatePct}%
          </div>
        </div>
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">교차검증 출처 보유 기업</div>
          <div className="mt-1 font-mono text-xl font-bold text-tealaccent-700">
            {dataQuality.companyCrossVerifiedRatePct}%
          </div>
        </div>
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">핵심 항목 완성도</div>
          <div className="mt-1 font-mono text-xl font-bold text-navy-900">
            {dataQuality.coreFieldCompletenessPct}%
          </div>
        </div>
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">최신성(24개월 내)</div>
          <div className="mt-1 font-mono text-xl font-bold text-navy-900">
            {dataQuality.freshnessRatePct}%
          </div>
        </div>
        <div className="vl-card p-3.5">
          <div className="text-[11px] text-slate-500">중복 / 수치 충돌</div>
          <div className="mt-1 font-mono text-xl font-bold text-tealaccent-700">
            {dataQuality.duplicateCompanyCount + dataQuality.duplicateRoundCount} / {dataQuality.numericConflictCount}건
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="vl-card flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            ["ALL", `전체 출처 (${sources.length})`],
            ["OFFICIAL", "공식 발표·공시"],
            ["THIRD_PARTY", "제3자 보도·조사기관"],
            ["STALE", `오래된 자료 >24개월 (${dataQuality.staleSourceIds.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTypeFilter(key)}
              className={`rounded border px-2.5 py-1 text-xs font-medium ${
                typeFilter === key
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> CSV 내보내기
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Excel (.xlsx) 내보내기
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" /> 출처 추가
          </button>
          <button
            type="button"
            onClick={resetToVerifiedSnapshot}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> 초기 DB 복원
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAddSource} className="vl-card grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="원문 제목 *"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs md:col-span-2"
          />
          <input
            type="text"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            placeholder="발표 기관 / 매체"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="출처 URL (https://...) *"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <input
            type="date"
            value={publishedDate}
            onChange={(e) => setPublishedDate(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value as SourceType)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            <option value="official_release">공식 보도자료</option>
            <option value="third_party_media">제3자 언론 보도</option>
            <option value="regulatory_filing">공시 자료 (DART/SEC)</option>
            <option value="research_report">시장조사 보고서</option>
          </select>
          <input
            type="text"
            value={facts}
            onChange={(e) => setFacts(e.target.value)}
            placeholder="이 출처가 뒷받침하는 핵심 사실"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs md:col-span-2"
          />
          <button
            type="submit"
            className="rounded bg-tealaccent-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-tealaccent-600"
          >
            미확인 상태로 등록
          </button>
        </form>
      )}

      {/* Sources Table */}
      <div className="vl-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="vl-table w-full">
            <thead>
              <tr>
                <th>ID</th>
                <th>원문 제목 · 뒷받침 사실</th>
                <th>기관 / 유형</th>
                <th>발표일 / 확인일</th>
                <th>검증 상태</th>
                <th>링크</th>
              </tr>
            </thead>
            <tbody>
              {filteredSources.map((s) => {
                const isStale = dataQuality.staleSourceIds.includes(s.sourceId);
                return (
                  <tr key={s.sourceId}>
                    <td className="font-mono text-xs font-semibold text-tealaccent-700">
                      {s.sourceId}
                    </td>
                    <td>
                      <div className="font-medium text-navy-900">{s.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-600">{s.supportedFacts}</div>
                    </td>
                    <td className="text-xs whitespace-nowrap">
                      <div>{s.publisher}</div>
                      <div className="text-[10.5px] text-slate-500">{s.sourceType}</div>
                    </td>
                    <td className="font-mono text-xs whitespace-nowrap">
                      <div>{s.publishedDate}</div>
                      <div className="text-[10.5px] text-slate-400">확인 {s.verifiedDate}</div>
                      {isStale && (
                        <span className="mt-0.5 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                          24개월 경과
                        </span>
                      )}
                    </td>
                    <td className="text-xs whitespace-nowrap">
                      {s.verificationStatus === "verified_cross_checked" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-tealaccent-50 px-1.5 py-0.5 text-[11px] font-medium text-tealaccent-700">
                          <ShieldCheck className="h-3 w-3" /> 원문 교차확인
                        </span>
                      ) : s.verificationStatus === "verified_single_source" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                          <ShieldCheck className="h-3 w-3" /> 단독 원문확인
                        </span>
                      ) : s.verificationStatus === "partial_archive_only" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                          <AlertTriangle className="h-3 w-3" /> 홈페이지·아카이브
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                          <AlertTriangle className="h-3 w-3" /> 미확인(오프라인)
                        </span>
                      )}
                    </td>
                    <td>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-xs text-tealaccent-700 hover:underline"
                      >
                        열기 <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="vl-card p-4">
        <h3 className="mb-2 text-xs font-bold text-navy-900">
          데이터 수정 및 리포트 생성 이력 ({auditLogs.length}건)
        </h3>
        <div className="space-y-1.5 max-h-44 overflow-y-auto">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <div>
                <span className="font-mono font-semibold text-tealaccent-700">{log.action}</span>
                <span className="mx-1.5 text-slate-300">|</span>
                <span className="font-medium text-navy-900">{log.target}</span>
                <span className="ml-2 text-slate-600">{log.detail}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
