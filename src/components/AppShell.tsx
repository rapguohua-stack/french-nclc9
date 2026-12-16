"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  AudioWaveform,
  BookOpen,
  GitBranch,
  Award,
  Settings,
  Menu,
  X,
  Gauge,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { TTSSpeed } from "@/lib/tts";
import { AUDIO_COUNT } from "@/data/audio_manifest";

const NAV_ITEMS = [
  { href: "/", label: "指挥台", fullLabel: "每日指挥台 & NCLC 仪表盘", icon: LayoutDashboard },
  { href: "/phonetics", label: "语音拼读", fullLabel: "语音与拼读实验室", icon: AudioWaveform },
  { href: "/vocab", label: "抗遗忘词库", fullLabel: "图文双编码词库", icon: BookOpen },
  { href: "/grammar", label: "语法动词", fullLabel: "语法骨架树 & 动词道场", icon: GitBranch },
  { href: "/tcf", label: "TCF 爆破", fullLabel: "TCF Canada 四科专项舱", icon: Award },
  { href: "/settings", label: "设置同步", fullLabel: "设置中心 & 题库扩容", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { state, updateSettings, cefrStageLabel } = useApp();

  const scores = state.nclcScores;
  const weakest = Object.entries(scores).sort((a, b) => a[1] - b[1])[0];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 bg-white z-30">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 via-indigo-600 to-rose-600 text-white font-bold shadow-sm">
            FR
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900">
              TCF NCLC 9 冲刺舱
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              零基础 → 加拿大移民 C1
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-50 text-blue-700 shadow-2xs ring-1 ring-blue-200/70"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.fullLabel}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-3 bg-slate-50/70">
          <div className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-[11px] font-bold text-indigo-800 text-center">
            🏅 欧标段位：{cefrStageLabel}
          </div>
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 text-center">
            🎧 已加载 {AUDIO_COUNT} 条巴黎法语原声
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">当前最短板</span>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-700">
              {weakest[0]} · NCLC {weakest[1]}
            </span>
          </div>
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Gauge className="h-3.5 w-3.5" />
              <span>全局法语朗读语速</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([0.75, 1.0, 1.2] as TTSSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => updateSettings({ ttsRate: spd })}
                  className={`rounded-lg py-1 text-xs font-semibold transition ${
                    state.settings.ttsRate === spd
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (<768px) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur md:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="打开全功能菜单"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1.5">
              <span>TCF NCLC 9</span>
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                {cefrStageLabel.split(" ")[0]}
              </span>
            </div>
            <div className="text-[10px] text-slate-500">
              短板: {weakest[0]} (NCLC {weakest[1]}) · {AUDIO_COUNT} 原声
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {([0.75, 1.0, 1.2] as TTSSpeed[]).map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => updateSettings({ ttsRate: spd })}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                state.settings.ttsRate === spd
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </header>

      {/* Mobile Top-Left Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-700 to-rose-600 text-xs font-bold text-white">
                  FR
                </div>
                <span className="font-bold text-slate-900">全功能导航</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="关闭菜单"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.fullLabel}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-100 p-4 text-xs text-slate-500">
              全程零 VIP 限制 · 纯静态离线可用 · 支持 JSON 无限扩容
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (<768px) */}
      <nav
        aria-label="底部快捷导航"
        className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-6 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-2 text-[10px] font-medium transition ${
                active ? "text-blue-600" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className={`h-4 w-4 mb-0.5 ${active ? "stroke-[2.5]" : ""}`} />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
