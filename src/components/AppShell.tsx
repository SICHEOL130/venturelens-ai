"use client";

import React, { useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Calculator,
  Database,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Layers,
  Menu,
  Newspaper,
  Scale,
  X,
} from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { NavTabId } from "@/lib/types";

interface NavItem {
  id: NavTabId;
  num: string;
  label: string;
  labelKr: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "INTELLIGENCE & SOURCING",
    items: [
      { id: "overview", num: "01", label: "Overview", labelKr: "투자 리서치 대시보드", icon: BarChart3 },
      { id: "sourcing", num: "02", label: "Deal Sourcing", labelKr: "스타트업 발굴", icon: Building2 },
      { id: "company", num: "03", label: "Company Analysis", labelKr: "기업 심층 분석", icon: BookOpen },
      { id: "industry", num: "04", label: "Industry Map", labelKr: "산업 및 시장 분석", icon: Layers },
      { id: "competitor", num: "05", label: "Competitor Analysis", labelKr: "경쟁사 비교", icon: GitCompare },
    ],
  },
  {
    title: "CVC EVALUATION & FINANCE",
    items: [
      { id: "synergy", num: "06", label: "CVC Synergy", labelKr: "전략적 사업 시너지", icon: Briefcase },
      { id: "evaluation", num: "07", label: "Investment Evaluation", labelKr: "투자 검토 평가 모델", icon: Scale },
      { id: "financial", num: "08", label: "Financial Analysis", labelKr: "재무 및 사업성 분석", icon: Calculator },
    ],
  },
  {
    title: "AI AGENT & OUTPUTS",
    items: [
      { id: "news", num: "09", label: "News Intelligence", labelKr: "투자·산업 뉴스클리핑", icon: Newspaper },
      { id: "agent", num: "10", label: "AI Research Agent", labelKr: "리서치 에이전트", icon: Bot },
      { id: "memo", num: "11", label: "Investment Memo", labelKr: "투자 검토서 생성", icon: FileText },
      { id: "reports", num: "12", label: "Reports", labelKr: "산업분석·LP 보고서", icon: FileSpreadsheet },
      { id: "sources", num: "13", label: "Data Sources", labelKr: "데이터 및 출처 관리", icon: Database },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { activeTab, setActiveTab, companies, sources, dataQuality, fxReference } =
    useVentureLens();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab) ??
    NAV_GROUPS[0].items[0];

  const portfolioCount = companies.filter(
    (c) => c.relationshipType === "doosan_portfolio"
  ).length;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-50 border-r border-slate-200">
      <div className="bg-navy-900 px-4 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-tealaccent-600 text-xs font-bold tracking-tight text-white">
              VL
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">VentureLens AI</div>
              <div className="text-[10px] tracking-wider text-slate-300 uppercase">
                Deep Tech Intelligence
              </div>
            </div>
          </div>
          <button
            type="button"
            className="rounded p-1 text-slate-300 hover:bg-slate-800 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="메뉴 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileOpen(false);
                    }}
                    className={`group flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? "bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200 border-l-2 border-l-tealaccent-600"
                        : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-tealaccent-600" : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    <span className="font-mono text-[10px] text-slate-400">{item.num}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 bg-white px-3.5 py-3 text-[11px] text-slate-600 space-y-1">
        <div className="flex items-center justify-between font-medium text-navy-900">
          <span className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-tealaccent-600" />
            검증 DB 스냅샷
          </span>
          <span className="font-mono text-[10px] text-tealaccent-700">
            {companies.length}사 · {sources.length}출처
          </span>
        </div>
        <div className="text-[10.5px] text-slate-500 leading-snug">
          기준일 {fxReference.baseDate} · 포트폴리오 {portfolioCount}사 · 교차출처{" "}
          {dataQuality.companyCrossVerifiedRatePct}%
        </div>
        <div className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-600">
          독립 개인 연구 프로젝트 · 공식 내부 기준 아님
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-68 max-w-[82vw]">{renderSidebarContent()}</div>
          <div
            className="flex-1 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="메뉴 열기"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-tealaccent-600">
                  {currentItem.num}
                </span>
                <h1 className="truncate text-sm font-semibold text-navy-900 sm:text-base">
                  {currentItem.label}
                </h1>
                <span className="hidden text-xs text-slate-400 sm:inline">
                  — {currentItem.labelKr}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="hidden rounded border border-tealaccent-600/30 bg-tealaccent-50 px-2 py-0.5 font-medium text-tealaccent-700 md:inline-block">
              공개 자료 기반 · 미공개 N/A 원칙
            </span>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-600">
              FREE DEMO
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 lg:px-7 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
