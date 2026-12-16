import { NextRequest, NextResponse } from "next/server";
import companiesJson from "@data/companies.json";
import fundingJson from "@data/funding-rounds.json";
import sourcesJson from "@data/sources.json";
import newsJson from "@data/news.json";
import industryJson from "@data/industry-data.json";
import affiliatesJson from "@data/cvc-affiliates.json";
import financialJson from "@data/sample-financial-scenarios.json";
import { runResearchAgent } from "@/lib/research-agent";
import {
  Company,
  CvcAffiliate,
  FinancialScenarioInput,
  FundingRound,
  IndustrySector,
  NewsItem,
  SourceItem,
} from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body?.query ?? "").trim();
    if (!query || query.length > 500) {
      return NextResponse.json(
        { error: "질의는 1자 이상 500자 이하로 입력해 주세요." },
        { status: 400 }
      );
    }

    const liveEnabled = process.env.ENABLE_LIVE_LLM === "true";
    const hasKey = Boolean(
      process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY
    );

    const companies: Company[] = Array.isArray(body?.companies)
      ? (body.companies as Company[])
      : (companiesJson.companies as Company[]);
    const affiliates: CvcAffiliate[] = Array.isArray(body?.affiliates)
      ? (body.affiliates as CvcAffiliate[])
      : (affiliatesJson.affiliates as CvcAffiliate[]);
    const sources: SourceItem[] = Array.isArray(body?.sources)
      ? (body.sources as SourceItem[])
      : (sourcesJson.sources as SourceItem[]);
    const news: NewsItem[] = Array.isArray(body?.news)
      ? (body.news as NewsItem[])
      : (newsJson.items as NewsItem[]);

    const result = runResearchAgent(query, {
      companies,
      rounds: fundingJson.rounds as FundingRound[],
      sources,
      news,
      sectors: industryJson.sectors as IndustrySector[],
      affiliates,
      scenarios: financialJson.scenarios as FinancialScenarioInput[],
    });

    return NextResponse.json({
      ...result,
      llmStatus:
        liveEnabled && hasKey
          ? "configured_optional"
          : "disabled_free_deterministic_demo (ENABLE_LIVE_LLM=false 또는 API 키 미설정)",
    });
  } catch {
    return NextResponse.json(
      { error: "리서치 에이전트 요청을 처리하는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
