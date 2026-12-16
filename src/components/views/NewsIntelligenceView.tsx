"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Plus } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { SectorName } from "@/lib/types";

const CATEGORIES = [
  "ALL",
  "신규 투자 유치",
  "기술 개발 및 연구 성과",
  "신제품 출시",
  "주요 고객 확보",
  "파트너십",
  "인수합병",
  "사업 확장",
  "기업의 재무 및 사업 관련 이슈",
  "산업 정책 및 규제 변화",
  "경쟁사 동향",
];

export function NewsIntelligenceView() {
  const { news, addNewsItem } = useVentureLens();
  const [catFilter, setCatFilter] = useState("ALL");
  const [sectorFilter, setSectorFilter] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState<SectorName>("산업 자동화");
  const [category, setCategory] = useState("신규 투자 유치");
  const [summary, setSummary] = useState("");
  const [significance, setSignificance] = useState("");
  const [url, setUrl] = useState("");

  const filtered = useMemo(() => {
    return news
      .filter((n) => {
        if (catFilter !== "ALL" && n.category !== catFilter) return false;
        if (sectorFilter !== "ALL" && n.sector !== sectorFilter) return false;
        return true;
      })
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  }, [news, catFilter, sectorFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !companyName.trim()) return;
    const today = "2026-12-16";
    addNewsItem({
      id: `NEWS-USER-${Date.now()}`,
      eventId: `EVT-USER-${Date.now()}`,
      title: title.trim(),
      companyId: null,
      companyName: companyName.trim(),
      sector,
      category,
      publishedDate: today,
      eventDate: today,
      summary: summary.trim() || "사용자 추가 뉴스 요약",
      investmentSignificance: significance.trim() || "추가 리서치 검토 필요",
      sourceId: null,
      url: url.trim() || "https://example.com",
      reliability: "User Input",
      duplicateCount: 1,
    });
    setTitle("");
    setCompanyName("");
    setSummary("");
    setSignificance("");
    setUrl("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <strong className="text-navy-900">검증 스냅샷 + 사용자 추가 모드:</strong> 본 기본 무료 데모는 사전에 교차 검증된 뉴스 사건({news.length}건, 중복 보도 사건 단위 병합)과 사용자가 추가한 기사를 관리합니다. 자동 실시간 뉴스 크롤링은 외부 API 미연동 상태이며, 정기 수집용 n8n 템플릿은 <code>automations/n8n/</code>에 별도 제공합니다.
      </div>

      <div className="vl-card flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex flex-wrap gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "전체 뉴스 분류" : c}
              </option>
            ))}
          </select>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="ALL">전체 산업 분야</option>
            <option value="AI 및 Physical AI">AI 및 Physical AI</option>
            <option value="로보틱스">로보틱스</option>
            <option value="산업 자동화">산업 자동화</option>
            <option value="반도체">반도체</option>
            <option value="에너지">에너지</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1 rounded bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
        >
          <Plus className="h-3.5 w-3.5" /> 뉴스클리핑 추가
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="vl-card grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="기사 제목 *"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs md:col-span-2"
          />
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="관련 기업명 *"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value as SectorName)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            <option value="AI 및 Physical AI">AI 및 Physical AI</option>
            <option value="로보틱스">로보틱스</option>
            <option value="산업 자동화">산업 자동화</option>
            <option value="반도체">반도체</option>
            <option value="에너지">에너지</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            {CATEGORIES.filter((c) => c !== "ALL").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="출처 URL"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="핵심 내용 요약"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs md:col-span-3"
          />
          <input
            type="text"
            value={significance}
            onChange={(e) => setSignificance(e.target.value)}
            placeholder="투자 리서치 관점에서의 중요성"
            className="rounded border border-slate-300 px-2.5 py-1.5 text-xs md:col-span-2"
          />
          <button
            type="submit"
            className="rounded bg-tealaccent-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-tealaccent-600"
          >
            클리핑 등록
          </button>
        </form>
      )}

      <div className="space-y-3">
        {filtered.map((n) => (
          <article key={n.id} className="vl-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded bg-navy-900 px-2 py-0.5 font-medium text-white">
                  {n.category}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {n.sector}
                </span>
                <span className="font-semibold text-tealaccent-700">{n.companyName}</span>
                <span className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                  동일사건 병합 {n.duplicateCount}건 · 신뢰도 {n.reliability}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                사건일 {n.eventDate} · 발표일 {n.publishedDate}
              </div>
            </div>
            <h3 className="mt-2 text-sm font-bold text-navy-900">{n.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{n.summary}</p>
            <div className="mt-2.5 rounded border-l-2 border-tealaccent-600 bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <strong className="text-navy-900">투자 리서치 시사점:</strong>{" "}
              {n.investmentSignificance}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span className="font-mono">
                {n.eventId} {n.sourceId ? `· ${n.sourceId}` : ""}
              </span>
              <a
                href={n.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-tealaccent-700 hover:underline"
              >
                출처 원문 <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
