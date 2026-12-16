"use client";

import React, { useState } from "react";
import { Bot, Play, Wrench, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { useVentureLens } from "@/context/VentureLensContext";
import { AgentResponse } from "@/lib/research-agent";

const QUICK_QUESTIONS = [
  "물류 자동화 분야에서 조사할 기업을 찾아줘.",
  "Contoro Robotics와 Pickle Robot을 비교해 줘.",
  "Contoro Robotics의 실제 투자 유치 이력을 정리해 줘.",
  "두산로보틱스와 연결 가능성이 있는 기술을 검토해 줘.",
  "Dexterity 투자 검토 시 확인해야 할 리스크를 정리해 줘.",
  "자료가 부족한 기업을 알려줘.",
  "Hurotics 투자 검토서를 작성해 줘.",
  "재무 시나리오에서 예상 MOIC와 Runway를 계산해 줘.",
];

export function ResearchAgentView() {
  const { companies, affiliates, sources, news } = useVentureLens();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AgentResponse[]>([]);

  const submitQuery = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          companies,
          affiliates,
          sources,
          news,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "에이전트 호출 중 오류가 발생했습니다.");
      } else {
        setHistory((prev) => [data as AgentResponse, ...prev]);
        setQuery("");
      }
    } catch {
      setError("네트워크 오류로 리서치 에이전트를 호출하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Left Panel: Mode Notice & Quick Prompts */}
      <div className="space-y-4">
        <div className="vl-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-navy-900">AGENT ENGINE MODE</span>
            <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
              DETERMINISTIC FREE
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            11종 결정론적 분석 도구(<code>search_companies</code>, <code>compare_companies</code>,{" "}
            <code>assess_cvc_synergy</code> 등)를 호출하여 실제 데이터베이스에 존재하는 사실과 계산 결과만 반환합니다.
          </p>
          <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
            <strong>외부 LLM 연동 상태:</strong> 기본값 <code>ENABLE_LIVE_LLM=false</code> (API 키 미설정 시 외부 유료 LLM은 비활성화되며 규칙 기반 도구 호출로만 동작합니다.)
          </div>
        </div>

        <div className="vl-card p-4">
          <div className="mb-2.5 text-xs font-bold text-navy-900">
            투자심사 RA 대표 질의 (클릭 시 실행)
          </div>
          <div className="space-y-1.5">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => submitQuery(q)}
                className="flex w-full items-start gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-xs text-slate-700 hover:border-tealaccent-600 hover:bg-white hover:text-navy-900"
              >
                <span className="font-mono text-[10px] font-bold text-tealaccent-700">
                  0{idx + 1}
                </span>
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel: Interactive Query + Tool Call Trace */}
      <div className="space-y-4 lg:col-span-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(query);
          }}
          className="vl-card flex gap-2 p-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: Contoro Robotics와 Pickle Robot을 비교해 줘 / 두산에너빌리티 시너지 검토해 줘..."
            className="flex-1 rounded border border-slate-300 px-3 py-2 text-xs focus:border-tealaccent-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center gap-1.5 rounded bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            분석 실행
          </button>
        </form>

        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        {history.length === 0 ? (
          <div className="vl-card p-8 text-center text-xs text-slate-500">
            <Bot className="mx-auto mb-2 h-7 w-7 text-slate-400" />
            좌측 대표 질의를 클릭하거나 자연어 질문을 입력하면, 에이전트가 실제 분석 도구를 호출하고 근거 출처와 함께 결과를 제시합니다.
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item, idx) => (
              <div key={idx} className="vl-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-4 py-2.5 text-xs text-white">
                  <span className="font-medium">Q. {item.query}</span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                      item.status === "completed"
                        ? "bg-tealaccent-600 text-white"
                        : "bg-amber-600 text-white"
                    }`}
                  >
                    {item.status === "completed" ? "분석 완료" : "데이터 부족 안내"}
                  </span>
                </div>

                <div className="p-4 space-y-4">
                  <p className="text-xs font-medium leading-relaxed text-navy-900">
                    {item.summary}
                  </p>

                  {/* Executed Tool Calls */}
                  {item.toolCalls.length > 0 && (
                    <div className="rounded border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                        <Wrench className="h-3.5 w-3.5 text-tealaccent-600" />
                        실행된 분석 도구 ({item.toolCalls.length}개)
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {item.toolCalls.map((tc, tIdx) => (
                          <div
                            key={tIdx}
                            className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                          >
                            <span className="font-mono font-semibold text-tealaccent-700">
                              {tc.tool}()
                            </span>
                            <span className="text-slate-600">{tc.outputSummary}</span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {tc.durationMs}ms
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3-Column Evidence Breakdown */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded border border-tealaccent-600/30 bg-tealaccent-50/40 p-3 text-xs">
                      <div className="flex items-center gap-1 font-bold text-tealaccent-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 확인된 사실 (Facts)
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                        {item.verifiedFacts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                      <div className="font-bold text-navy-900">분석 해석 (Reasoning)</div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                        {item.analystReasoning.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded border border-amber-200 bg-amber-50/40 p-3 text-xs">
                      <div className="flex items-center gap-1 font-bold text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5" /> 추가 확인·한계
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700">
                        {item.missingOrVerificationNeeded.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {item.generatedReportMarkdown && (
                    <details className="rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                      <summary className="cursor-pointer font-semibold text-navy-900">
                        생성된 초안 전문 보기 (Markdown)
                      </summary>
                      <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded bg-white p-3 font-mono text-[11px] text-slate-700">
                        {item.generatedReportMarkdown}
                      </pre>
                    </details>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    <span>
                      연결 출처:{" "}
                      <strong className="font-mono text-tealaccent-700">
                        {item.citedSourceIds.join(", ") || "없음"}
                      </strong>
                    </span>
                    <span className="font-mono text-[10px]">{item.mode}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
