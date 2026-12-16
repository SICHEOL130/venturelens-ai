import {
  Company,
  CvcAffiliate,
  FundingRound,
  GeneratedReport,
  IndustrySector,
  NewsItem,
  SourceItem,
} from "./types";
import { analyzeCvcSynergy } from "./cvc-synergy";
import { calculateDataQuality } from "./data-quality";
import { DEFAULT_WEIGHTS, evaluateCompany, EvaluationWeightConfig } from "./evaluation";
import { escapeHtml, formatOriginalCurrency, formatUsdMillions, relationshipBadgeLabel } from "./format";

function wrapHtmlDocument(title: string, asOfDate: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)} — VentureLens AI</title>
<style>
  body { font-family: 'Pretendard', 'Malgun Gothic', -apple-system, sans-serif; color: #0F172A; line-height: 1.65; max-width: 920px; margin: 0 auto; padding: 36px 28px; background: #FFFFFF; }
  header { border-bottom: 2px solid #0F172A; padding-bottom: 14px; margin-bottom: 24px; }
  .eyebrow { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #0D7490; font-weight: 700; }
  h1 { font-size: 24px; margin: 6px 0 4px; color: #0F172A; }
  .meta { font-size: 12px; color: #475569; }
  h2 { font-size: 16px; color: #0F172A; border-left: 3px solid #0D7490; padding-left: 10px; margin-top: 24px; margin-bottom: 10px; }
  p, li { font-size: 13.5px; color: #1E293B; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0 18px; font-size: 12.5px; }
  th, td { border: 1px solid #CBD5E1; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: #F1F5F9; font-weight: 700; color: #0F172A; }
  .notice { background: #F8FAFC; border: 1px solid #CBD5E1; padding: 10px 14px; font-size: 12px; color: #475569; margin-bottom: 18px; }
  @media print { body { padding: 12px; } }
</style>
</head>
<body>
<header>
  <div class="eyebrow">VENTURELENS AI · DEEP TECH INVESTMENT INTELLIGENCE</div>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">작성 기준일: ${escapeHtml(asOfDate)} | 개인 연구·분석 프레임워크 산출물 (특정 CVC 공식 투자 의견 아님)</div>
</header>
<div class="notice">본 보고서는 공개 자료와 현재 플랫폼에 등록된 데이터베이스를 바탕으로 동적 생성되었으며, 확정적인 투자 추천이나 수익률을 보장하지 않습니다. 미공개 항목은 N/A로 명시합니다.</div>
${bodyHtml}
</body>
</html>`;
}

export function generateInvestmentMemo(
  company: Company,
  allCompanies: Company[],
  rounds: FundingRound[],
  sources: SourceItem[],
  affiliates: CvcAffiliate[],
  weights: EvaluationWeightConfig = DEFAULT_WEIGHTS,
  asOfDate = "2026-12-16"
): GeneratedReport {
  const evalRes = evaluateCompany(company, weights);
  const compRounds = rounds.filter((r) => r.companyId === company.id);
  const compSources = sources.filter((s) => company.sourceIds.includes(s.sourceId));
  const bestAffiliate =
    affiliates.find((a) =>
      a.targetSynergyTags.some((t) =>
        `${company.sector} ${company.subSector} ${company.techTags.join(" ")}`
          .toLowerCase()
          .includes(t.toLowerCase().split("(")[0].trim())
      )
    ) ?? affiliates[0];
  const synergy = bestAffiliate ? analyzeCvcSynergy(company, bestAffiliate) : null;
  const peers = allCompanies.filter(
    (c) => c.id !== company.id && (c.sector === company.sector || company.competitors.some((n) => c.name.includes(n)))
  );

  const md = [
    `# 투자 검토서 (Investment Memo): ${company.name} (${company.nameKr})`,
    `> 작성 기준일: ${asOfDate} | 구분: ${relationshipBadgeLabel(company.relationshipType)} | 신뢰도: ${company.dataReliability}`,
    `> **고지:** 본 초안은 공개 자료 기반 개인 연구 분석 프레임워크 결과이며, 두산인베스트먼트의 내부 평가 기준이나 확정 투자 추천을 의미하지 않습니다.`,
    ``,
    `## 1. Executive Summary`,
    `- **핵심 요약:** ${company.name}는 ${company.country}(${company.hq}) 소재 ${company.sector}(${company.subSector}) 기업으로, ${company.coreProduct}을(를) 개발합니다.`,
    `- **평가 요약 (개인 연구 프레임워크):** 확인 가능 항목 가중평균 **${evalRes.weightedScoreObserved ?? "N/A"} / 5.00** (근거 확보율 **${evalRes.evidenceCoveragePct}%**, 상태: ${evalRes.completionStatus}). ${evalRes.cautionFlag ?? ""}`,
    `- **검토 방향:** 확정적 투자 권고가 아닌 추가 실사(DD) 우선순위 검토 대상입니다.`,
    ``,
    `## 2. 기업 개요`,
    `- 본사: ${company.hq} | 설립연도: ${company.foundedYear ?? "미공개"} | 공식 홈페이지: ${company.website || "미공개"}`,
    `- 분야: ${company.sector} > ${company.subSector}`,
    `- 상용화 단계: ${company.commercializationStage}`,
    ``,
    `## 3. 핵심 기술 및 제품`,
    `- **핵심 제품:** ${company.coreProduct}`,
    `- **기술 키워드:** ${company.techTags.join(", ")}`,
    `- **공개 기술 근거:** ${company.techAdvantageEvidence.length > 0 ? company.techAdvantageEvidence.join(" / ") : "추가 검증 필요 (미확보)"}`,
    ``,
    `## 4. 해결하려는 문제`,
    `- ${company.problemSolved}`,
    ``,
    `## 5. 산업 및 시장 환경`,
    `- 소속 섹터: ${company.sector}. 동일 섹터 내 플랫폼 등록 비교 기업 ${peers.length}개사(${peers.slice(0, 4).map((p) => p.name).join(", ") || "없음"}) 확인.`,
    ``,
    `## 6. 사업모델`,
    `- **수익모델:** ${company.businessModel}`,
    `- **목표 고객군:** ${company.targetCustomers}`,
    `- **공개 고객사/파트너:** ${company.disclosedCustomersPartners}`,
    ``,
    `## 7. 경쟁사 및 차별화 요소`,
    `- **주요 경쟁사:** ${company.competitors.join(", ") || "추가 조사 필요"}`,
    `- **성능 지표:** 처리량(${company.performanceMetrics.throughputPph}), 가반하중(${company.performanceMetrics.maxPayload}), 배치 규모(${company.performanceMetrics.deploymentScale})`,
    ``,
    `## 8. 투자 유치 이력 및 공개 재무 정보`,
    `- **최신 투자 단계:** ${company.fundingStage} (${company.latestFundingDate ?? "일자 미공개"})`,
    `- **최신 라운드 금액:** ${formatOriginalCurrency(company.latestRoundAmount, company.latestRoundCurrency)} (참고 환산: ${formatUsdMillions(company.latestRoundAmountUsdM)})`,
    `- **누적 공개 투자금:** ${formatOriginalCurrency(company.totalDisclosedFunding, company.totalFundingCurrency)} | **공개 기업가치:** ${formatUsdMillions(company.disclosedValuationUsdM)}`,
    `- **주요 투자사:** ${company.investors.join(", ") || "미공개"}`,
    compRounds.length > 0
      ? compRounds
          .map(
            (r) =>
              `  - [${r.announcedDate}] ${r.stage}: ${formatOriginalCurrency(r.amount, r.currency)} (참여: ${r.investors.join(", ")})`
          )
          .join("\n")
      : `- 상세 라운드 이력: 공개 자료 부족 (추가 확인 필요)`,
    `- **공개 재무 정보:** ${company.publicFinancials.isPublic ? `상장사 (매출 ${formatOriginalCurrency(company.publicFinancials.revenue, "USD")}, ${company.publicFinancials.revenueYear ?? "연도 미기재"})` : `비상장 — ${company.publicFinancials.note}`}`,
    ``,
    `## 9. 주요 투자 검토 포인트`,
    `- 가중치 기준 확인 가능 항목 점수 ${evalRes.weightedScoreObserved ?? "N/A"}점(근거 확보율 ${evalRes.evidenceCoveragePct}%).`,
    `- 주요 강점: ${company.techAdvantageEvidence[0] ?? "추가 기술 실사 필요"}`,
    ``,
    `## 10. CVC 전략적 시너지 가설`,
    synergy
      ? `- **검토 계열사:** ${synergy.affiliateName} (${synergy.relationshipStatus})\n- **기술/사업 적합도 가설:** 기술 ${synergy.technicalFitLevel} / 사업 ${synergy.businessFitLevel}\n- **시너지 유형:** ${synergy.synergyTypes.join(", ")}\n- **예상 시나리오:** ${synergy.expectedScenarios.join(" | ")}\n- *주의:* ${synergy.disclaimer}`
      : `- 등록된 계열사 정보 부족으로 시너지 가설 미산출.`,
    ``,
    `## 11. 주요 리스크`,
    ...company.keyRisks.map((r) => `- ${r}`),
    ``,
    `## 12. 추가 실사 및 확인이 필요한 질문 (Due Diligence)`,
    ...company.missingInfo.map((m) => `- [정보 부족/미공개] ${m}`),
    ...(synergy ? synergy.diligenceQuestions.map((q) => `- [CVC 실사] ${q}`) : []),
    ``,
    `## 13. 종합 검토 의견`,
    `- 현재 공개 자료 기준 **검토 우선순위: ${evalRes.evidenceCoveragePct >= 80 && (evalRes.weightedScoreObserved ?? 0) >= 4 ? "높음 (심층 실사 권장)" : "중간 (미공개 핵심 지표 보완 후 재검토)"}**.`,
    `- 비상장 재무·단위경제성·고객 계약 등 미공개 항목(${company.missingInfo.length}건)의 사실 확인 전까지는 최종 투자 판단을 유보합니다.`,
    ``,
    `## 14. 참고자료 및 출처`,
    ...(compSources.length > 0
      ? compSources.map((s) => `- [${s.sourceId}] ${s.title} (${s.publisher}, 발표: ${s.publishedDate}, 확인: ${s.verifiedDate}) — ${s.url}`)
      : ["- 연결된 공식 출처 없음 (출처 보강 필요)"]),
  ].join("\n");

  const bodyHtml = `
    <h2>1. Executive Summary</h2>
    <p><strong>${escapeHtml(company.name)} (${escapeHtml(company.nameKr)})</strong> — ${escapeHtml(company.sector)} / ${escapeHtml(company.subSector)} (${escapeHtml(relationshipBadgeLabel(company.relationshipType))}). 확인 가능 항목 가중평균 <strong>${evalRes.weightedScoreObserved ?? "N/A"} / 5.00</strong> (근거 확보율 ${evalRes.evidenceCoveragePct}%, ${escapeHtml(evalRes.completionStatus)}).</p>
    <h2>2. 기업 개요 및 핵심 기술 (2~4)</h2>
    <table>
      <tr><th>본사 / 설립</th><td>${escapeHtml(company.hq)} (${company.foundedYear ?? "미공개"})</td><th>투자 단계</th><td>${escapeHtml(company.fundingStage)} (${company.latestFundingDate ?? "미공개"})</td></tr>
      <tr><th>핵심 제품</th><td colspan="3">${escapeHtml(company.coreProduct)}</td></tr>
      <tr><th>해결 문제</th><td colspan="3">${escapeHtml(company.problemSolved)}</td></tr>
      <tr><th>사업모델</th><td colspan="3">${escapeHtml(company.businessModel)}</td></tr>
    </table>
    <h2>3. 투자 유치 및 공개 재무 (5~8)</h2>
    <table>
      <tr><th>최신 라운드</th><td>${escapeHtml(formatOriginalCurrency(company.latestRoundAmount, company.latestRoundCurrency))} (${escapeHtml(formatUsdMillions(company.latestRoundAmountUsdM))})</td><th>누적 공개 투자금</th><td>${escapeHtml(formatOriginalCurrency(company.totalDisclosedFunding, company.totalFundingCurrency))}</td></tr>
      <tr><th>공개 기업가치</th><td>${escapeHtml(formatUsdMillions(company.disclosedValuationUsdM))}</td><th>공개 재무</th><td>${escapeHtml(company.publicFinancials.note)}</td></tr>
      <tr><th>주요 투자사</th><td colspan="3">${escapeHtml(company.investors.join(", ") || "미공개")}</td></tr>
    </table>
    <h2>4. CVC 전략적 시너지 가설 및 리스크 (9~12)</h2>
    <p><strong>검토 계열사:</strong> ${escapeHtml(synergy ? `${synergy.affiliateName} — 기술 ${synergy.technicalFitLevel} / 사업 ${synergy.businessFitLevel} (${synergy.synergyTypes.join(", ")})` : "N/A")}</p>
    <ul>${company.keyRisks.map((r) => `<li><strong>리스크:</strong> ${escapeHtml(r)}</li>`).join("")}</ul>
    <p><strong>추가 실사(미공개) 항목:</strong> ${escapeHtml(company.missingInfo.join(" · ") || "없음")}</p>
    <h2>5. 종합 검토 의견 및 참고 출처 (13~14)</h2>
    <p>본 검토서는 확정적 투자 추천이 아니며, 미공개 항목(${company.missingInfo.length}건) 확인을 위한 1차 리서치 초안입니다.</p>
    <ul>${compSources.map((s) => `<li>[${escapeHtml(s.sourceId)}] ${escapeHtml(s.title)} (${escapeHtml(s.publisher)}, ${escapeHtml(s.publishedDate)}) — ${escapeHtml(s.url)}</li>`).join("") || "<li>등록된 출처 없음</li>"}</ul>
  `;

  return {
    id: `rpt-memo-${company.id}-${Date.now()}`,
    type: "investment_memo",
    title: `투자 검토서 — ${company.name} (${company.nameKr})`,
    createdAt: new Date().toISOString(),
    asOfDate,
    targetName: company.name,
    markdown: md,
    html: wrapHtmlDocument(`투자 검토서 — ${company.name}`, asOfDate, bodyHtml),
    sourceIds: company.sourceIds,
  };
}

export function generateDynamicReport(params: {
  type: GeneratedReport["type"];
  companies: Company[];
  rounds: FundingRound[];
  sources: SourceItem[];
  news: NewsItem[];
  sectors: IndustrySector[];
  affiliates: CvcAffiliate[];
  targetCompanyId?: string;
  targetSectorName?: string;
  asOfDate?: string;
}): GeneratedReport {
  const asOfDate = params.asOfDate ?? "2026-12-16";

  if (params.type === "investment_memo" || params.type === "company_deep_dive") {
    const target =
      params.companies.find((c) => c.id === params.targetCompanyId) ?? params.companies[0];
    const memo = generateInvestmentMemo(
      target,
      params.companies,
      params.rounds,
      params.sources,
      params.affiliates,
      DEFAULT_WEIGHTS,
      asOfDate
    );
    return {
      ...memo,
      type: params.type,
      title:
        params.type === "company_deep_dive"
          ? `기업 심층 분석 보고서 — ${target.name}`
          : memo.title,
    };
  }

  if (params.type === "data_quality") {
    const dq = calculateDataQuality(params.companies, params.rounds, params.sources, asOfDate);
    const md = [
      `# 리서치 데이터 품질 감사 보고서 (Research Data Quality Report)`,
      `> 작성 기준일: ${asOfDate} | 대상 기업: ${dq.totalCompanies}개사 | 등록 출처: ${params.sources.length}건`,
      ``,
      `## 1. 핵심 품질 지표 (출처 등록률 vs 교차검증 출처 보유율 분리)`,
      `- 출처 ID 등록률 (단순 연결): **${dq.sourceCoveragePct}%**`,
      `- 개별 원문·공시 URL 비율 (홈페이지·아카이브 제외): **${dq.directOriginalUrlRatePct}%** (홈페이지/아카이브 전용 ${dq.homepageOrArchiveSourceCount}건)`,
      `- 교차검증 상태 등록 출처 비율: **${dq.verifiedSourceRatePct}%**`,
      `- 교차검증 등록 출처 보유 기업 비율: **${dq.companyCrossVerifiedRatePct}%** *(※ 교차검증 상태로 등록된 원문 출처를 1건 이상 보유한 기업 비율이며, 모든 개별 사실의 검증 정확도를 의미하지 않음)*`,
      `- 핵심 10개 항목 평균 완성도: **${dq.coreFieldCompletenessPct}%**`,
      `- 중복 기업/라운드 비율: **${dq.duplicateRatePct}%** (기업 중복 ${dq.duplicateCompanyCount}건, 라운드 중복 ${dq.duplicateRoundCount}건)`,
      `- 최신성(24개월 이내) 충족 비율: **${dq.freshnessRatePct}%** (오래된 출처: ${dq.staleSourceIds.join(", ") || "없음"})`,
      `- 출처·라운드 간 수치 충돌 건수: **${dq.numericConflictCount}건**`,
      ``,
      `## 2. 기업별 누락 항목 현황`,
      ...dq.companyMissingSummary.map(
        (c) => `- **${c.companyName}** (완성도 ${c.completenessPct}%): 누락 ${c.missingCount}건 (${c.missingFields.join(", ") || "없음"})`
      ),
    ].join("\n");

    const html = wrapHtmlDocument(
      "리서치 데이터 품질 감사 보고서",
      asOfDate,
      `<h2>1. 핵심 품질 지표</h2><table><tr><th>출처 확보율</th><td>${dq.sourceCoveragePct}%</td><th>핵심 항목 완성도</th><td>${dq.coreFieldCompletenessPct}%</td></tr><tr><th>중복 비율</th><td>${dq.duplicateRatePct}%</td><th>수치 충돌</th><td>${dq.numericConflictCount}건</td></tr></table><h2>2. 기업별 완성도</h2><table><tr><th>기업명</th><th>완성도</th><th>누락 항목</th></tr>${dq.companyMissingSummary.map((c) => `<tr><td>${escapeHtml(c.companyName)}</td><td>${c.completenessPct}%</td><td>${escapeHtml(c.missingFields.join(", ") || "없음")}</td></tr>`).join("")}</table>`
    );

    return {
      id: `rpt-dq-${Date.now()}`,
      type: "data_quality",
      title: `리서치 데이터 품질 보고서 (${dq.totalCompanies}개 기업)`,
      createdAt: new Date().toISOString(),
      asOfDate,
      targetName: "전체 데이터베이스",
      markdown: md,
      html,
      sourceIds: params.sources.map((s) => s.sourceId),
    };
  }

  if (params.type === "weekly_news") {
    const sorted = [...params.news].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
    const md = [
      `# 주간 투자·산업 뉴스클리핑 보고서`,
      `> 작성 기준일: ${asOfDate} | 수록 사건: ${sorted.length}건 (중복 기사 사건 단위 병합)`,
      ``,
      ...sorted.map(
        (n, idx) =>
          `### ${idx + 1}. [${n.category}] ${n.title}\n- 기업/분야: ${n.companyName} (${n.sector}) | 발표일: ${n.publishedDate} | 중복 병합: ${n.duplicateCount}건\n- 요약: ${n.summary}\n- **투자 리서치 시사점:** ${n.investmentSignificance}\n- 출처: ${n.url}`
      ),
    ].join("\n\n");

    const html = wrapHtmlDocument(
      "주간 투자·산업 뉴스클리핑 보고서",
      asOfDate,
      `<h2>수록 뉴스클리핑 (${sorted.length}건)</h2><table><tr><th>발표일</th><th>분류</th><th>기업</th><th>제목 및 리서치 시사점</th></tr>${sorted.map((n) => `<tr><td>${escapeHtml(n.publishedDate)}</td><td>${escapeHtml(n.category)}</td><td>${escapeHtml(n.companyName)}</td><td><strong>${escapeHtml(n.title)}</strong><br/>${escapeHtml(n.investmentSignificance)}</td></tr>`).join("")}</table>`
    );

    return {
      id: `rpt-news-${Date.now()}`,
      type: "weekly_news",
      title: `주간 투자·산업 뉴스클리핑 (${sorted.length}건)`,
      createdAt: new Date().toISOString(),
      asOfDate,
      targetName: "전체 뉴스",
      markdown: md,
      html,
      sourceIds: Array.from(new Set(sorted.map((n) => n.sourceId).filter(Boolean) as string[])),
    };
  }

  if (params.type === "startup_comparison") {
    const focus = params.companies.filter((c) =>
      ["cmp-contoro", "cmp-pickle", "cmp-dexterity"].includes(c.id)
    );
    const list = focus.length >= 2 ? focus : params.companies.slice(0, 3);
    const md = [
      `# 스타트업 비교 분석 보고서 (${list.map((c) => c.name).join(" vs ")})`,
      `> 작성 기준일: ${asOfDate} | 비교 기업: ${list.length}개사`,
      ``,
      `| 비교 항목 | ${list.map((c) => c.name).join(" | ")} |`,
      `|---|${list.map(() => "---").join("|")}|`,
      `| 구분 | ${list.map((c) => relationshipBadgeLabel(c.relationshipType)).join(" | ")} |`,
      `| 설립/본사 | ${list.map((c) => `${c.foundedYear ?? "N/A"} / ${c.hq}`).join(" | ")} |`,
      `| 핵심 제품 | ${list.map((c) => c.coreProduct).join(" | ")} |`,
      `| 최신 라운드 | ${list.map((c) => `${c.fundingStage} ${formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency)}`).join(" | ")} |`,
      `| 공개 기업가치 | ${list.map((c) => formatUsdMillions(c.disclosedValuationUsdM)).join(" | ")} |`,
      `| 최대 가반하중 | ${list.map((c) => c.performanceMetrics.maxPayload).join(" | ")} |`,
      `| 주요 투자사/고객 | ${list.map((c) => c.disclosedCustomersPartners).join(" | ")} |`,
      ``,
      `## 리스크 및 한계`,
      `- 비상장 기업 간 시간당 처리량(PPH) 및 매출이 동일한 기준으로 공개되지 않아 단일 성능 지표 순위화는 불가합니다.`,
    ].join("\n");

    const html = wrapHtmlDocument(
      `스타트업 비교 분석 보고서`,
      asOfDate,
      `<h2>동일 기준 비교표</h2><table><tr><th>항목</th>${list.map((c) => `<th>${escapeHtml(c.name)}</th>`).join("")}</tr><tr><td>구분</td>${list.map((c) => `<td>${escapeHtml(relationshipBadgeLabel(c.relationshipType))}</td>`).join("")}</tr><tr><td>핵심 제품</td>${list.map((c) => `<td>${escapeHtml(c.coreProduct)}</td>`).join("")}</tr><tr><td>최신 라운드</td>${list.map((c) => `<td>${escapeHtml(c.fundingStage)} / ${escapeHtml(formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency))}</td>`).join("")}</tr><tr><td>공개 기업가치</td>${list.map((c) => `<td>${escapeHtml(formatUsdMillions(c.disclosedValuationUsdM))}</td>`).join("")}</tr></table>`
    );

    return {
      id: `rpt-comp-${Date.now()}`,
      type: "startup_comparison",
      title: `스타트업 비교 분석 보고서 (${list.map((c) => c.name).join(" vs ")})`,
      createdAt: new Date().toISOString(),
      asOfDate,
      targetName: list.map((c) => c.name).join(", "),
      markdown: md,
      html,
      sourceIds: Array.from(new Set(list.flatMap((c) => c.sourceIds))),
    };
  }

  if (params.type === "cvc_synergy") {
    const portfolio = params.companies.filter((c) => c.relationshipType === "doosan_portfolio");
    const rows = portfolio.map((c) => {
      const aff =
        params.affiliates.find((a) =>
          a.targetSynergyTags.some((t) =>
            `${c.sector} ${c.subSector} ${c.techTags.join(" ")}`
              .toLowerCase()
              .includes(t.toLowerCase().split("(")[0].trim())
          )
        ) ?? params.affiliates[0];
      return analyzeCvcSynergy(c, aff);
    });
    const md = [
      `# CVC 전략적 시너지 분석 보고서`,
      `> 작성 기준일: ${asOfDate} | 분석 대상: 공개 포트폴리오 ${rows.length}개사 × ${params.affiliates.length}개 계열사`,
      `> 본 보고서는 공개 자료 기반 잠재 시너지 가설이며, 실제 계열사 계약·내부 평가 의견을 의미하지 않습니다.`,
      ``,
      `| 기업명 | 연결 계열사(가설) | 기술 적합도 | 사업 적합도 | 시너지 유형 |`,
      `|---|---|---|---|---|`,
      ...rows.map(
        (r) => `| ${r.companyName} | ${r.affiliateName} | ${r.technicalFitLevel} | ${r.businessFitLevel} | ${r.synergyTypes.join(", ")} |`
      ),
    ].join("\n");

    const html = wrapHtmlDocument(
      "CVC 전략적 시너지 분석 보고서",
      asOfDate,
      `<h2>포트폴리오별 시너지 가설 매트릭스</h2><table><tr><th>기업명</th><th>연결 계열사</th><th>기술 적합도</th><th>사업 적합도</th><th>시너지 유형</th></tr>${rows.map((r) => `<tr><td>${escapeHtml(r.companyName)}</td><td>${escapeHtml(r.affiliateName)}</td><td>${escapeHtml(r.technicalFitLevel)}</td><td>${escapeHtml(r.businessFitLevel)}</td><td>${escapeHtml(r.synergyTypes.join(", "))}</td></tr>`).join("")}</table>`
    );

    return {
      id: `rpt-syn-${Date.now()}`,
      type: "cvc_synergy",
      title: `CVC 전략적 시너지 분석 보고서 (${rows.length}개사)`,
      createdAt: new Date().toISOString(),
      asOfDate,
      targetName: "CVC 포트폴리오",
      markdown: md,
      html,
      sourceIds: Array.from(new Set(rows.flatMap((r) => r.sourceIds))),
    };
  }

  // Default: industry_trend
  const sec =
    params.sectors.find((s) => s.name === params.targetSectorName) ?? params.sectors[0];
  const secCompanies = params.companies.filter((c) => c.sector === sec.name);
  const md = [
    `# 산업 동향 및 LP 리서치 보고서: ${sec.name} (${sec.nameEn})`,
    `> 작성 기준일: ${asOfDate} | 분석 기업: ${secCompanies.length}개사 (포트폴리오 ${secCompanies.filter((c) => c.relationshipType === "doosan_portfolio").length}개 · 비교기업 ${secCompanies.filter((c) => c.relationshipType !== "doosan_portfolio").length}개)`,
    ``,
    `## 1. 조사 목적 및 상용화 단계`,
    `- **상용화 단계:** ${sec.commercializationStage}`,
    `- **주요 고객군:** ${sec.keyCustomers}`,
    ``,
    `## 2. 공개 시장 규모 및 전망 (출처·정의 분리 표기)`,
    ...(sec.marketSizes.length > 0
      ? sec.marketSizes.map(
          (m) =>
            `- **${m.segment}** (${m.agency}, ${m.region}): ${m.baseYear}년 ${m.baseValueUsdB ? `$${m.baseValueUsdB}B` : "대수 기준"} → ${m.forecastYear ?? "N/A"}년 ${m.forecastValueUsdB ? `$${m.forecastValueUsdB}B` : "N/A"} (CAGR ${m.cagrPct ?? "N/A"}%) — 정의: ${m.definition} [${m.sourceId}]`
        )
      : ["- 본 섹터에 등록된 단일 통합 시장 규모 통계 없음 (추가 조사 필요)"]),
    ``,
    `## 3. 밸류체인 및 주요 기업`,
    ...sec.valueChain.map(
      (v) =>
        `- **${v.stage}:** ${v.description} (관련 기업: ${v.companyIds.map((id) => params.companies.find((c) => c.id === id)?.name ?? id).join(", ") || "CVC 연계 축"})`
    ),
    ``,
    `## 4. 성장 요인 및 리스크`,
    ...sec.growthDrivers.map((g) => `- [성장 요인] ${g}`),
    ...sec.keyRisks.map((r) => `- [주요 리스크] ${r}`),
  ].join("\n");

  const html = wrapHtmlDocument(
    `산업 동향 보고서 — ${sec.name}`,
    asOfDate,
    `<h2>1. 섹터 개요</h2><p>상용화 단계: ${escapeHtml(sec.commercializationStage)} | 등록 기업: ${secCompanies.length}개사</p><h2>2. 밸류체인</h2><ul>${sec.valueChain.map((v) => `<li><strong>${escapeHtml(v.stage)}</strong>: ${escapeHtml(v.description)}</li>`).join("")}</ul><h2>3. 등록 기업 요약</h2><table><tr><th>기업명</th><th>구분</th><th>단계</th><th>최신 투자</th></tr>${secCompanies.map((c) => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(relationshipBadgeLabel(c.relationshipType))}</td><td>${escapeHtml(c.fundingStage)}</td><td>${escapeHtml(formatOriginalCurrency(c.latestRoundAmount, c.latestRoundCurrency))}</td></tr>`).join("")}</table>`
  );

  return {
    id: `rpt-ind-${sec.id}-${Date.now()}`,
    type: "industry_trend",
    title: `산업 동향 보고서 — ${sec.name} (${secCompanies.length}개사)`,
    createdAt: new Date().toISOString(),
    asOfDate,
    targetName: sec.name,
    markdown: md,
    html,
    sourceIds: Array.from(
      new Set([
        ...sec.marketSizes.map((m) => m.sourceId),
        ...secCompanies.flatMap((c) => c.sourceIds),
      ])
    ),
  };
}
