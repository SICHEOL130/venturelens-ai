"""
VentureLens AI — Empirical Validation Studies (A, B, C)
Runs deterministic quality, evaluation sensitivity, and financial accuracy studies
against the verified deep-tech company database.
"""
import json
import math
from datetime import datetime
from pathlib import Path
import numpy as np
from scipy.stats import spearmanr

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

companies = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))["companies"]
rounds = json.loads((DATA / "funding-rounds.json").read_text(encoding="utf-8"))["rounds"]
sources = json.loads((DATA / "sources.json").read_text(encoding="utf-8"))["sources"]
scenarios = json.loads((DATA / "sample-financial-scenarios.json").read_text(encoding="utf-8"))["scenarios"]

AS_OF = datetime(2026, 12, 16)

# ------------------------------------------------------------------
# STUDY A: Enterprise Data Quality Evaluation
# ------------------------------------------------------------------
source_map = {s["sourceId"]: s for s in sources}
with_valid_source = sum(
    1 for c in companies if c["sourceIds"] and any(sid in source_map for sid in c["sourceIds"])
)
source_coverage_pct = round(with_valid_source / len(companies) * 100, 1)

core_checks = [
    lambda c: bool(c["country"] and c["hq"]),
    lambda c: c["foundedYear"] is not None,
    lambda c: bool(c["website"]),
    lambda c: bool(c["coreProduct"]),
    lambda c: bool(c["businessModel"]),
    lambda c: bool(c["fundingStage"]),
    lambda c: c["latestRoundAmount"] is not None,
    lambda c: c["disclosedValuation"] is not None,
    lambda c: c["publicFinancials"]["revenue"] is not None,
    lambda c: len(c["sourceIds"]) > 0,
]
filled = sum(sum(1 for fn in core_checks if fn(c)) for c in companies)
total_cells = len(companies) * len(core_checks)
core_completeness_pct = round(filled / total_cells * 100, 1)

dup_names = len(companies) - len({c["name"].lower().strip() for c in companies})
dup_rounds = len(rounds) - len({(r["companyId"], r["stage"].lower(), r["announcedDate"]) for r in rounds})
dup_rate_pct = round((dup_names + dup_rounds) / (len(companies) + len(rounds)) * 100, 2)

def is_direct_original_url(s):
    gran = s.get("urlGranularity")
    if gran:
        return gran in ("direct_article", "official_filing")
    url = s.get("url", "")
    stripped = url.split("://", 1)[-1]
    parts = stripped.split("/", 1)
    return len(parts) > 1 and len(parts[1].strip("/")) > 0

direct_original_sources = [s for s in sources if is_direct_original_url(s)]
direct_original_url_pct = round(len(direct_original_sources) / len(sources) * 100, 1)
homepage_or_archive_ids = [s["sourceId"] for s in sources if not is_direct_original_url(s)]

# Strict fact verification: requires BOTH direct original URL AND cross-checked status
verified_src_pct = round(
    sum(1 for s in sources if is_direct_original_url(s) and s["verificationStatus"] == "verified_cross_checked")
    / len(sources) * 100, 1
)
company_cross_verified_count = sum(
    1
    for c in companies
    if any(
        sid in source_map
        and is_direct_original_url(source_map[sid])
        and source_map[sid]["verificationStatus"] == "verified_cross_checked"
        for sid in c["sourceIds"]
    )
)
company_cross_verified_pct = round(company_cross_verified_count / len(companies) * 100, 1)
stale_ids = [
    s["sourceId"]
    for s in sources
    if (AS_OF - datetime.strptime(s["publishedDate"], "%Y-%m-%d")).days > 730
]
freshness_pct = round((len(sources) - len(stale_ids)) / len(sources) * 100, 1)

conflicts = []
for c in companies:
    if (
        c["latestRoundAmount"] is not None
        and c["totalDisclosedFunding"] is not None
        and c["latestRoundCurrency"] == c["totalFundingCurrency"]
        and c["latestRoundAmount"] > c["totalDisclosedFunding"]
    ):
        conflicts.append(c["id"])

study_a = {
    "asOfDate": "2026-12-16",
    "totalCompanies": len(companies),
    "doosanPortfolioCount": sum(1 for c in companies if c["relationshipType"] == "doosan_portfolio"),
    "benchmarkPeerCount": sum(1 for c in companies if c["relationshipType"] == "benchmark_peer"),
    "totalFundingRounds": len(rounds),
    "totalSources": len(sources),
    "sourceRegistrationRatePct": source_coverage_pct,
    "sourceCoveragePct": source_coverage_pct,
    "directOriginalUrlRatePct": direct_original_url_pct,
    "verifiedSourceRatePct": verified_src_pct,
    "companyCrossVerifiedRatePct": company_cross_verified_pct,
    "companyCrossVerifiedRateDefinition": "교차검증 상태(verified_cross_checked)로 등록된 개별 원문·공시 출처를 1건 이상 보유한 기업의 비율이며, 기업 프로필 내 모든 개별 사실의 검증 정확도를 의미하지 않음",
    "homepageOrArchiveSourceIds": homepage_or_archive_ids,
    "coreFieldCompletenessPct": core_completeness_pct,
    "duplicateCompanyCount": dup_names,
    "duplicateRoundCount": dup_rounds,
    "duplicateRatePct": dup_rate_pct,
    "freshnessWithin24MonthsPct": freshness_pct,
    "staleSourceIds": stale_ids,
    "numericConflictCount": len(conflicts),
}

# ------------------------------------------------------------------
# STUDY B: Investment Evaluation Model & Weight Sensitivity Analysis
# ------------------------------------------------------------------
WEIGHT_PRESETS = {
    "Default (Balanced)": {
        "techCompetitiveness": 25,
        "marketGrowth": 20,
        "commercialization": 20,
        "cvcSynergy": 20,
        "financialHealth": 10,
        "teamExecution": 5,
    },
    "CVC Synergy Focus (40%)": {
        "techCompetitiveness": 20,
        "marketGrowth": 15,
        "commercialization": 15,
        "cvcSynergy": 40,
        "financialHealth": 5,
        "teamExecution": 5,
    },
    "Deep Tech Focus (40%)": {
        "techCompetitiveness": 40,
        "marketGrowth": 20,
        "commercialization": 15,
        "cvcSynergy": 10,
        "financialHealth": 10,
        "teamExecution": 5,
    },
    "Commercial & Financial (50%)": {
        "techCompetitiveness": 20,
        "marketGrowth": 15,
        "commercialization": 30,
        "cvcSynergy": 10,
        "financialHealth": 20,
        "teamExecution": 5,
    },
}

def eval_all(weights):
    assert abs(sum(weights.values()) - 100) < 1e-6
    rows = []
    for c in companies:
        sc = c["evaluationScores"]
        w_sum = 0.0
        obs_w = 0.0
        cnt = 0
        for k, w in weights.items():
            v = sc[k]["score"]
            if v is not None:
                w_sum += v * w
                obs_w += w
                cnt += 1
        score = round(w_sum / obs_w, 3) if obs_w > 0 else None
        rows.append({
            "companyId": c["id"],
            "companyName": c["name"],
            "score": score,
            "evidenceCoveragePct": round(cnt / 6 * 100, 1),
        })
    rows.sort(key=lambda x: (x["evidenceCoveragePct"] >= 60, x["score"] or -1), reverse=True)
    return rows

default_rows = eval_all(WEIGHT_PRESETS["Default (Balanced)"])
default_rank_map = {r["companyId"]: i + 1 for i, r in enumerate(default_rows)}

sensitivity_summary = []
for pname, w in WEIGHT_PRESETS.items():
    rlist = eval_all(w)
    rmap = {r["companyId"]: i + 1 for i, r in enumerate(rlist)}
    ids = [c["id"] for c in companies]
    rho, pval = spearmanr([default_rank_map[i] for i in ids], [rmap[i] for i in ids])
    sensitivity_summary.append({
        "preset": pname,
        "weightSum": sum(w.values()),
        "spearmanRhoVsDefault": round(float(rho), 4),
        "pValue": round(float(pval), 6),
        "top5": [{"rank": i + 1, "company": r["companyName"], "score": r["score"], "coveragePct": r["evidenceCoveragePct"]} for i, r in enumerate(rlist[:5])],
    })

study_b = {
    "missingHandlingPolicy": "N/A 항목에 임의 중간 점수 미부여, 확인 가능 가중치 합으로 정규화하고 근거 확보율(%) 별도 표기",
    "companiesWithMissingFinancials": sum(1 for c in companies if c["evaluationScores"]["financialHealth"]["score"] is None),
    "meanEvidenceCoveragePct": round(float(np.mean([r["evidenceCoveragePct"] for r in default_rows])), 1),
    "sensitivityScenarios": sensitivity_summary,
}

# ------------------------------------------------------------------
# STUDY C: Financial Formula Verification Against Known Ground Truth
# ------------------------------------------------------------------
def calc_fin(inp):
    rev_g = ((inp["currentRevenue"] - inp["priorRevenue"]) / inp["priorRevenue"] * 100) if inp["priorRevenue"] > 0 else None
    gm = ((inp["currentRevenue"] - inp["cogs"]) / inp["currentRevenue"] * 100) if inp["currentRevenue"] > 0 else None
    net_burn = inp["monthlyGrossBurn"] - inp["monthlyCashInflow"]
    runway = (inp["cashBalance"] / net_burn) if net_burn > 0 else None
    bep = (inp["fixedCostsAnnual"] / (1 - inp["variableCostRatio"])) if 0 <= inp["variableCostRatio"] < 1 else None
    post = inp["preMoneyValuation"] + inp["investmentAmount"]
    init_own = inp["investmentAmount"] / post
    dil_own = init_own * (1 - inp["futureDilutionPct"] / 100)
    exit_val = inp["exitRevenue"] * inp["exitEvRevenueMultiple"]
    proceeds = exit_val * dil_own
    moic = proceeds / inp["investmentAmount"]
    irr = (math.pow(moic, 1 / inp["exitYear"]) - 1) * 100 if moic > 0 else -100.0
    return {
        "revGrowthPct": None if rev_g is None else round(rev_g, 2),
        "grossMarginPct": None if gm is None else round(gm, 2),
        "runwayMonths": None if runway is None else round(runway, 1),
        "breakEvenRevenue": None if bep is None else round(bep),
        "moic": round(moic, 2),
        "irrPct": round(irr, 2),
    }

base_res = calc_fin(scenarios[0])
# Known analytical ground truth for Base Case:
# revGrowth=(7M-3.5M)/3.5M=100%, gm=(7M-3.15M)/7M=55%, netBurn=250k -> runway=18M/250k=72.0m
# bep=5.5M/0.55=10,000,000, initOwn=5/50=10%, dilOwn=7.5%, exitVal=390M, proceeds=29.25M -> MOIC=5.85x, IRR=(5.85^(1/5)-1)=42.37%
gt_base = {"revGrowthPct": 100.0, "grossMarginPct": 55.0, "runwayMonths": 72.0, "breakEvenRevenue": 10000000, "moic": 5.85, "irrPct": 42.37}

edge_zero_prior = calc_fin({**scenarios[0], "priorRevenue": 0})
edge_profitable = calc_fin({**scenarios[0], "monthlyGrossBurn": 400000, "monthlyCashInflow": 500000})
edge_invalid_vc = calc_fin({**scenarios[0], "variableCostRatio": 1.0})

fin_checks = [
    {"case": "Base Case Analytical Match", "passed": base_res == gt_base, "computed": base_res, "expected": gt_base},
    {"case": "Bull Case MOIC & IRR", "passed": calc_fin(scenarios[1])["moic"] == 14.08, "computed": calc_fin(scenarios[1])},
    {"case": "Bear Case MOIC & IRR", "passed": calc_fin(scenarios[2])["moic"] == 1.14, "computed": calc_fin(scenarios[2])},
    {"case": "Zero Prior Revenue (Div-by-Zero Safe)", "passed": edge_zero_prior["revGrowthPct"] is None},
    {"case": "Profitable Net Burn <= 0 (Infinite Runway)", "passed": edge_profitable["runwayMonths"] is None},
    {"case": "Invalid Variable Cost Ratio >= 1 (Safe BEP)", "passed": edge_invalid_vc["breakEvenRevenue"] is None},
]

study_c = {
    "totalTestCases": len(fin_checks),
    "passedCount": sum(1 for x in fin_checks if x["passed"]),
    "passRatePct": round(sum(1 for x in fin_checks if x["passed"]) / len(fin_checks) * 100, 1),
    "cases": fin_checks,
}

out = {
    "generatedAt": "2026-12-16",
    "pythonEnvironment": "Python 3.12+ (NumPy, SciPy)",
    "studyA_dataQuality": study_a,
    "studyB_evaluationSensitivity": study_b,
    "studyC_financialVerification": study_c,
}

out_path = DATA / "research-validation.json"
out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
print("VALIDATION STUDIES A/B/C COMPLETED:", out_path)
print("Study A:", json.dumps(study_a, ensure_ascii=False))
print("Study C:", study_c["passedCount"], "/", study_c["totalTestCases"])
