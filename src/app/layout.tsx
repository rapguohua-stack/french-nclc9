import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "TCF Canada NCLC 9 冲刺舱 | 零基础直达加拿大法语移民 C1",
  description:
    "纯静态零付费法语学习全框架网站：音标口腔图、SM-2 抗遗忘词库、6 阶语法树、动词变位道场、TCF Canada 听说读写四科爆破。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
