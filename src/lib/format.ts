export function formatOriginalCurrency(
  amount: number | null | undefined,
  currency: "USD" | "KRW" | "JPY" | null | undefined
): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "미공개 (N/A)";
  }
  if (currency === "USD") {
    if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2)}B`;
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    return `$${amount.toLocaleString()}`;
  }
  if (currency === "KRW") {
    if (amount >= 100_000_000) return `₩${(amount / 100_000_000).toFixed(0)}억`;
    return `₩${amount.toLocaleString()}`;
  }
  if (currency === "JPY") {
    if (amount >= 100_000_000) return `¥${(amount / 100_000_000).toFixed(2)}억`;
    return `¥${amount.toLocaleString()}`;
  }
  return amount.toLocaleString();
}

export function formatUsdMillions(usdM: number | null | undefined): string {
  if (usdM === null || usdM === undefined || !Number.isFinite(usdM)) return "N/A";
  if (usdM >= 1000) return `$${(usdM / 1000).toFixed(2)}B`;
  return `$${usdM.toFixed(1)}M`;
}

export function escapeHtml(text: string): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function relationshipBadgeLabel(type: string): string {
  if (type === "doosan_portfolio") return "두산인베스트먼트 포트폴리오";
  if (type === "user_added") return "사용자 등록 기업";
  return "비교 분석 기업 (Peer)";
}
