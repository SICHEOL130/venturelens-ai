"use client";

import React from "react";
import { VentureLensProvider, useVentureLens } from "@/context/VentureLensContext";
import { AppShell } from "@/components/AppShell";
import { OverviewView } from "@/components/views/OverviewView";
import { DealSourcingView } from "@/components/views/DealSourcingView";
import { CompanyAnalysisView } from "@/components/views/CompanyAnalysisView";
import { IndustryMapView } from "@/components/views/IndustryMapView";
import { CompetitorAnalysisView } from "@/components/views/CompetitorAnalysisView";
import { CvcSynergyView } from "@/components/views/CvcSynergyView";
import { InvestmentEvaluationView } from "@/components/views/InvestmentEvaluationView";
import { FinancialAnalysisView } from "@/components/views/FinancialAnalysisView";
import { NewsIntelligenceView } from "@/components/views/NewsIntelligenceView";
import { ResearchAgentView } from "@/components/views/ResearchAgentView";
import { InvestmentMemoView } from "@/components/views/InvestmentMemoView";
import { ReportsView } from "@/components/views/ReportsView";
import { DataSourcesView } from "@/components/views/DataSourcesView";

function ActiveViewRouter() {
  const { activeTab } = useVentureLens();
  switch (activeTab) {
    case "overview":
      return <OverviewView />;
    case "sourcing":
      return <DealSourcingView />;
    case "company":
      return <CompanyAnalysisView />;
    case "industry":
      return <IndustryMapView />;
    case "competitor":
      return <CompetitorAnalysisView />;
    case "synergy":
      return <CvcSynergyView />;
    case "evaluation":
      return <InvestmentEvaluationView />;
    case "financial":
      return <FinancialAnalysisView />;
    case "news":
      return <NewsIntelligenceView />;
    case "agent":
      return <ResearchAgentView />;
    case "memo":
      return <InvestmentMemoView />;
    case "reports":
      return <ReportsView />;
    case "sources":
      return <DataSourcesView />;
    default:
      return <OverviewView />;
  }
}

export default function HomePage() {
  return (
    <VentureLensProvider>
      <AppShell>
        <ActiveViewRouter />
      </AppShell>
    </VentureLensProvider>
  );
}
