import { Company, CvcAffiliate } from "./types";

export type SynergyType =
  | "기존 제품의 기술 고도화"
  | "신규 제품 및 서비스 개발"
  | "제조공정 개선"
  | "물류 및 운영 효율화"
  | "부품 및 공급망 연계"
  | "공동 기술 개발 가능성"
  | "고객 및 유통망 연계"
  | "신규 사업 진출 가능성";

export interface CvcSynergyAssessment {
  companyId: string;
  companyName: string;
  affiliateId: string;
  affiliateName: string;
  groupName: string;
  relationshipStatus: "공개 투자 포트폴리오 (실제 지분 투자 확인)" | "비교 기업 (잠재 시너지 가설 — 실제 협력 미확인)";
  matchedTags: string[];
  synergyTypes: SynergyType[];
  technicalFitLevel: "높음 (High)" | "보통 (Medium)" | "제한적 (Low)";
  businessFitLevel: "높음 (High)" | "보통 (Medium)" | "제한적 (Low)";
  startupCoreTech: string;
  affiliateCoreBusiness: string;
  expectedScenarios: string[];
  prerequisites: string[];
  risks: string[];
  diligenceQuestions: string[];
  sourceIds: string[];
  disclaimer: string;
}

export function analyzeCvcSynergy(
  company: Company,
  affiliate: CvcAffiliate
): CvcSynergyAssessment {
  const companyText = [
    company.sector,
    company.subSector,
    company.coreProduct,
    company.cvcSynergyNotes,
    ...company.techTags,
  ]
    .join(" ")
    .toLowerCase();

  const matchedTags = affiliate.targetSynergyTags.filter((tag) =>
    companyText.includes(tag.toLowerCase().split("(")[0].trim())
  );

  // Additional semantic keyword overlaps
  const affText = `${affiliate.name} ${affiliate.pillar} ${affiliate.coreBusiness}`.toLowerCase();
  const synergyTypes: SynergyType[] = [];

  if (company.sector === "AI 및 Physical AI" || companyText.includes("physical ai") || companyText.includes("월드모델")) {
    synergyTypes.push("기존 제품의 기술 고도화", "공동 기술 개발 가능성");
  }
  if (company.sector === "로보틱스" && (affText.includes("로봇") || affText.includes("건설") || affText.includes("제조"))) {
    synergyTypes.push("부품 및 공급망 연계", "신규 제품 및 서비스 개발");
  }
  if (company.sector === "산업 자동화" || companyText.includes("물류") || companyText.includes("하역")) {
    synergyTypes.push("물류 및 운영 효율화", "고객 및 유통망 연계");
  }
  if (companyText.includes("경로계획") || companyText.includes("비전") || companyText.includes("품질검사")) {
    synergyTypes.push("제조공정 개선");
  }
  if (company.sector === "반도체" && (affText.includes("반도체") || affText.includes("ccl") || affText.includes("테스트"))) {
    synergyTypes.push("부품 및 공급망 연계", "제조공정 개선");
  }
  if (company.sector === "에너지" && (affText.includes("원전") || affText.includes("에너지") || affText.includes("가스터빈"))) {
    synergyTypes.push("신규 사업 진출 가능성", "공동 기술 개발 가능성");
  }

  const uniqueTypes = Array.from(new Set(synergyTypes));
  if (uniqueTypes.length === 0) {
    uniqueTypes.push("신규 사업 진출 가능성");
  }

  const isDoosanPortfolio =
    company.relationshipType === "doosan_portfolio" &&
    affiliate.groupName.includes("두산");

  const technicalFitLevel: CvcSynergyAssessment["technicalFitLevel"] =
    matchedTags.length >= 2 || (isDoosanPortfolio && uniqueTypes.length >= 2)
      ? "높음 (High)"
      : matchedTags.length === 1 || uniqueTypes.length >= 2
      ? "보통 (Medium)"
      : "제한적 (Low)";

  const competitorAffiliateConflict =
    company.id === "cmp-rainbow" ||
    company.id === "cmp-bostondynamics" ||
    company.id === "cmp-pickle" ||
    company.id === "cmp-dexterity";

  const businessFitLevel: CvcSynergyAssessment["businessFitLevel"] =
    competitorAffiliateConflict && affiliate.groupName.includes("두산")
      ? "제한적 (Low)"
      : isDoosanPortfolio && technicalFitLevel === "높음 (High)"
      ? "높음 (High)"
      : technicalFitLevel !== "제한적 (Low)"
      ? "보통 (Medium)"
      : "제한적 (Low)";

  const expectedScenarios: string[] = [];
  if (isDoosanPortfolio) {
    expectedScenarios.push(
      `[포트폴리오 기반 시너지 가설] ${company.cvcSynergyNotes}`
    );
  }
  expectedScenarios.push(
    `[기술 연결 시나리오] ${company.name}의 '${company.subSector}' 기술을 ${affiliate.name}의 기존 사업(${affiliate.pillar})에 파일럿(PoC) 형태로 적용하여 성능·생산성 개선 검증`,
    `[사업화 연계 시나리오] ${affiliate.name}의 기존 글로벌 영업망·제조 인프라를 활용한 공동 제품 패키지화 또는 공급망 테스트베드 제공`
  );

  const prerequisites = [
    `${affiliate.name} 현장 설비·데이터 인터페이스(ROS2/OPC-UA/MES 등) 및 안전·보안 규격 호환성 사전 검증`,
    "단순 지분 투자 외 실제 현업 사업부(BU)의 PoC 예산·전담 담당자 배정 및 KPI 합의",
    "IP 귀속, 독점 공급 기간 및 타 고객사 판매 자유도(CVC 전략 충돌 방지)에 대한 계약 조건 명문화",
  ];

  const risks = [
    competitorAffiliateConflict
      ? "경쟁 대기업 그룹 자회사 또는 경쟁 SI(Toyota/Teradyne/Sumitomo/삼성/현대차) 지분 구조로 독점 협력 및 정보 공유 제약 가능성"
      : "스타트업 초기 상용화 단계에서의 양산 납기·품질 보증·유지보수(SLA) 역량 부족 리스크",
    "계열사 현업 조직의 단기 실적 KPI와 스타트업 중장기 기술 검증 일정 간 괴리",
  ];

  const diligenceQuestions = [
    `${company.name}의 현재 기술 성숙도(TRL)에서 ${affiliate.name} 실생산 라인에 바로 투입 가능한 PoC 기간과 예상 비용은 얼마인가?`,
    `${company.name}의 기존 전략적 투자자(SI) 또는 고객사 계약에 ${affiliate.name}과의 협력을 제한하는 경업·독점 조항이 존재하는가?`,
    "공개 자료에서 확인된 사실 외에, 양사 간 실제 공동개발(JDA)·공급 계약이 체결되어 있는가? (현재는 공개 자료 기반 가설 단계)",
  ];

  const sourceIds = Array.from(
    new Set([...company.sourceIds, ...(affiliate.sourceId ? [affiliate.sourceId] : [])])
  );

  return {
    companyId: company.id,
    companyName: company.name,
    affiliateId: affiliate.id,
    affiliateName: affiliate.name,
    groupName: affiliate.groupName,
    relationshipStatus: isDoosanPortfolio
      ? "공개 투자 포트폴리오 (실제 지분 투자 확인)"
      : "비교 기업 (잠재 시너지 가설 — 실제 협력 미확인)",
    matchedTags,
    synergyTypes: uniqueTypes,
    technicalFitLevel,
    businessFitLevel,
    startupCoreTech: company.coreProduct,
    affiliateCoreBusiness: affiliate.coreBusiness,
    expectedScenarios,
    prerequisites,
    risks,
    diligenceQuestions,
    sourceIds,
    disclaimer:
      "본 분석은 공개 자료에 기반한 개인 연구용 전략적 시너지 가설이며, 두산인베스트먼트 또는 해당 기업의 공식 내부 투자 의견·실제 계약 관계를 의미하지 않습니다.",
  };
}
