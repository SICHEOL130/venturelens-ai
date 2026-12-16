"use client";

import React, { useState } from "react";
import { Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { analyzeCvcSynergy } from "@/lib/cvc-synergy";

export function CvcSynergyView() {
  const { companies, affiliates, addAffiliate, selectedCompanyId, setSelectedCompanyId } =
    useVentureLens();

  const [selectedAffiliateId, setSelectedAffiliateId] = useState(
    affiliates[0]?.id ?? "aff-robotics"
  );
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom extensible CVC affiliate form
  const [groupName, setGroupName] = useState("");
  const [affName, setAffName] = useState("");
  const [pillar, setPillar] = useState("");
  const [coreBusiness, setCoreBusiness] = useState("");
  const [tagsText, setTagsText] = useState("");

  const company = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];
  const affiliate = affiliates.find((a) => a.id === selectedAffiliateId) ?? affiliates[0];
  const assessment = analyzeCvcSynergy(company, affiliate);

  const handleAddAffiliate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!affName.trim() || !coreBusiness.trim()) return;
    const created = {
      id: `aff-custom-${Date.now()}`,
      groupName: groupName.trim() || "사용자 정의 CVC 그룹",
      name: affName.trim(),
      nameEn: affName.trim(),
      pillar: pillar.trim() || "신규 사업 부문",
      coreBusiness: coreBusiness.trim(),
      targetSynergyTags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      sourceId: null,
      isCustom: true,
    };
    addAffiliate(created);
    setSelectedAffiliateId(created.id);
    setGroupName("");
    setAffName("");
    setPillar("");
    setCoreBusiness("");
    setTagsText("");
    setShowCustomForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-tealaccent-600/30 bg-tealaccent-50/50 px-4 py-3 text-xs text-slate-700">
        <strong className="text-navy-900">CVC 전략적 시너지 분석 원칙:</strong> 공개된 실제 지분 투자·협력 사실과 공개 자료 기반의 <strong>잠재적 시너지 가설</strong>을 엄격히 구분합니다. 본 결과는 특정 CVC의 내부 투자 의견이 아니며, 사용자가 다른 CVC·계열사 사업 정보를 직접 추가해 동일한 프레임워크로 분석할 수 있습니다.
      </div>

      {/* Pair Selector */}
      <div className="vl-card p-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              1. 분석 대상 스타트업 선택
            </label>
            <select
              value={company.id}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="mt-1.5 w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-navy-900"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.relationshipType === "doosan_portfolio" ? "두산 포트폴리오" : "비교 기업"}]{" "}
                  {c.name} — {c.subSector}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-navy-900">
                2. CVC 모기업 · 계열사 사업부 선택
              </label>
              <button
                type="button"
                onClick={() => setShowCustomForm(!showCustomForm)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-tealaccent-700 hover:underline"
              >
                <Plus className="h-3 w-3" /> 다른 CVC 계열사 추가
              </button>
            </div>
            <select
              value={affiliate.id}
              onChange={(e) => setSelectedAffiliateId(e.target.value)}
              className="mt-1.5 w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-navy-900"
            >
              {affiliates.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.groupName}] {a.name} ({a.pillar})
                </option>
              ))}
            </select>
          </div>
        </div>

        {showCustomForm && (
          <form
            onSubmit={handleAddAffiliate}
            className="grid grid-cols-1 gap-2.5 rounded border border-slate-200 bg-slate-50 p-3.5 md:grid-cols-3"
          >
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="CVC / 그룹명 (예: A그룹 CVC)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              required
              value={affName}
              onChange={(e) => setAffName(e.target.value)}
              placeholder="계열사/사업부명 *"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={pillar}
              onChange={(e) => setPillar(e.target.value)}
              placeholder="사업 부문 (예: 물류/모빌리티)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              required
              value={coreBusiness}
              onChange={(e) => setCoreBusiness(e.target.value)}
              placeholder="계열사 핵심 사업 설명 *"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs md:col-span-2"
            />
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="연계 기술 키워드 (쉼표 구분: Physical AI, 비전 AI)"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                className="rounded bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
              >
                커스텀 계열사 등록 및 분석
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Synergy Assessment Card */}
      <div className="vl-card p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                  assessment.relationshipStatus.includes("실제 지분 투자")
                    ? "bg-tealaccent-700 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" /> {assessment.relationshipStatus}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                출처: {assessment.sourceIds.join(", ") || "사용자 입력"}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-navy-900">
              {assessment.companyName} × {assessment.affiliateName} 전략적 시너지 검토
            </h2>
          </div>

          <div className="flex gap-2">
            <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <div className="text-[10px] text-slate-500">기술적 연결 가능성</div>
              <div className="mt-0.5 text-xs font-bold text-tealaccent-700">
                {assessment.technicalFitLevel}
              </div>
            </div>
            <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <div className="text-[10px] text-slate-500">사업적 연결 가능성</div>
              <div className="mt-0.5 text-xs font-bold text-navy-900">
                {assessment.businessFitLevel}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div className="font-bold text-navy-900">스타트업 핵심 기술 ({assessment.companyName})</div>
            <p className="mt-1.5 leading-relaxed text-slate-700">{assessment.startupCoreTech}</p>
          </div>
          <div className="rounded border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div className="font-bold text-navy-900">계열사 기존 사업 ({assessment.affiliateName})</div>
            <p className="mt-1.5 leading-relaxed text-slate-700">
              {assessment.affiliateCoreBusiness}
            </p>
          </div>
        </div>

        <div>
          <div className="text-xs font-bold text-navy-900">해당 시너지 유형</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {assessment.synergyTypes.map((st) => (
              <span
                key={st}
                className="rounded border border-tealaccent-600/30 bg-tealaccent-50 px-2.5 py-1 text-xs font-medium text-tealaccent-700"
              >
                {st}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded border border-slate-200 p-3.5 text-xs">
            <div className="font-bold text-navy-900">예상 활용 시나리오 (가설)</div>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700">
              {assessment.expectedScenarios.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="rounded border border-slate-200 p-3.5 text-xs">
            <div className="font-bold text-navy-900">도입 전제조건</div>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700">
              {assessment.prerequisites.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded border border-amber-200 bg-amber-50/40 p-3.5 text-xs">
            <div className="flex items-center gap-1 font-bold text-amber-900">
              <AlertCircle className="h-3.5 w-3.5" /> 리스크 및 추가 검증 사항
            </div>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700">
              {assessment.risks.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
              {assessment.diligenceQuestions.map((q, i) => (
                <li key={`q-${i}`} className="text-slate-600">
                  [DD 질문] {q}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-500">
          {assessment.disclaimer}
        </div>
      </div>
    </div>
  );
}
