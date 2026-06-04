import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "빠빅 - 프리랜서 시간 추적 & 인보이스",
  description: "프리랜서를 위한 시간 추적 및 인보이스 관리 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex">
        <aside className="w-64 bg-slate-900 text-white p-6 fixed h-full overflow-y-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold">빠빅</h1>
            <p className="text-sm text-slate-400">시간 추적 & 인보이스</p>
          </div>

          <nav className="space-y-2">
            <Link
              href="/"
              className="block px-4 py-2 rounded hover:bg-slate-800 transition"
            >
              대시보드
            </Link>
            <Link
              href="/clients"
              className="block px-4 py-2 rounded hover:bg-slate-800 transition"
            >
              고객
            </Link>
            <Link
              href="/projects"
              className="block px-4 py-2 rounded hover:bg-slate-800 transition"
            >
              프로젝트
            </Link>
            <Link
              href="/time-entries"
              className="block px-4 py-2 rounded hover:bg-slate-800 transition"
            >
              시간 기록
            </Link>
            <Link
              href="/invoices"
              className="block px-4 py-2 rounded hover:bg-slate-800 transition"
            >
              인보이스
            </Link>
          </nav>
        </aside>

        <main className="flex-1 ml-64">
          <div className="p-8">{children}</div>
        </main>
      </body>
    </html>
  );
}
