import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VentureLens AI — Deep Tech Investment Intelligence Platform",
  description:
    "기업형 벤처캐피털(CVC) 투자심사 및 딥테크 산업 리서치 의사결정 지원 플랫폼 (개인 연구·개발 프로젝트)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
