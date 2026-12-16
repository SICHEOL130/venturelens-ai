import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / "data"

companies = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))["companies"]
rounds = json.loads((DATA / "funding-rounds.json").read_text(encoding="utf-8"))["rounds"]
sources = json.loads((DATA / "sources.json").read_text(encoding="utf-8"))["sources"]
source_ids = {s["sourceId"] for s in sources}

broken_refs = []
conflicts = []
for c in companies:
    for sid in c.get("sourceIds", []):
        if sid not in source_ids:
            broken_refs.append((c["id"], sid))
    if (
        c.get("latestRoundAmount") is not None
        and c.get("totalDisclosedFunding") is not None
        and c.get("latestRoundCurrency") == c.get("totalFundingCurrency")
        and c["latestRoundAmount"] > c["totalDisclosedFunding"]
    ):
        conflicts.append(c["id"])

as_of = datetime(2026, 12, 16)
stale = []
for s in sources:
    try:
        dt = datetime.strptime(s["publishedDate"], "%Y-%m-%d")
        if (as_of - dt).days > 730:
            stale.append(s["sourceId"])
    except Exception:
        pass

direct_urls = [s["sourceId"] for s in sources if s.get("urlGranularity") in ("direct_article", "official_filing")]
non_direct_urls = [s["sourceId"] for s in sources if s.get("urlGranularity") not in ("direct_article", "official_filing")]
cross_verified_sources = [
    s["sourceId"]
    for s in sources
    if s.get("urlGranularity") in ("direct_article", "official_filing")
    and s.get("verificationStatus") == "verified_cross_checked"
]
company_cross_verified = [
    c["id"]
    for c in companies
    if any(sid in cross_verified_sources for sid in c.get("sourceIds", []))
]

report = {
    "auditedAt": "2026-12-16",
    "companyCount": len(companies),
    "roundCount": len(rounds),
    "sourceCount": len(sources),
    "sourceRegistrationRatePct": round(sum(1 for c in companies if c.get("sourceIds")) / len(companies) * 100, 1),
    "directOriginalUrlRatePct": round(len(direct_urls) / len(sources) * 100, 1),
    "crossVerifiedSourceRatePct": round(len(cross_verified_sources) / len(sources) * 100, 1),
    "companyCrossVerifiedRatePct": round(len(company_cross_verified) / len(companies) * 100, 1),
    "homepageOrArchiveSourceIds": non_direct_urls,
    "brokenSourceRefs": broken_refs,
    "numericConflicts": conflicts,
    "staleSourcesOver24Months": stale,
    "status": "PASS" if not broken_refs and not conflicts else "FAIL",
}
print(json.dumps(report, ensure_ascii=False, indent=2))
