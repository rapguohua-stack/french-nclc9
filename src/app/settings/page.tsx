"use client";

import React, { useState } from "react";
import {
  Cloud,
  Download,
  FileJson,
  KeyRound,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import {
  exportStateAsJson,
  getCustomPackTemplate,
  parseCustomDataPack,
  parseImportedState,
  pullFromSupabase,
  pushToSupabase,
} from "@/lib/storage";

export default function SettingsPage() {
  const {
    state,
    updateSettings,
    replaceState,
    mergeCustomPack,
    resetProgress,
  } = useApp();

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [customJsonText, setCustomJsonText] = useState("");
  const [syncing, setSyncing] = useState(false);

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportBackup = () => {
    const json = exportStateAsJson(state);
    downloadFile(
      `french-nclc9-backup-${new Date().toISOString().slice(0, 10)}.json`,
      json
    );
    setStatusMsg("✅ 已导出全量学习存档 (.json)");
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedState(text);
      replaceState(parsed);
      setStatusMsg("✅ 学习存档恢复成功！");
    } catch (err) {
      setStatusMsg(
        `❌ 导入失败：${err instanceof Error ? err.message : "格式错误"}`
      );
    }
  };

  const handleImportCustomPack = () => {
    try {
      const pack = parseCustomDataPack(customJsonText);
      mergeCustomPack(pack);
      setCustomJsonText("");
      setStatusMsg(
        `✅ 成功导入扩展题库：词汇 ${pack.vocab?.length ?? 0} 条，听力 ${
          pack.listening?.length ?? 0
        } 条，阅读 ${pack.reading?.length ?? 0} 条！`
      );
    } catch (err) {
      setStatusMsg(
        `❌ 题库 JSON 解析失败：${
          err instanceof Error ? err.message : "请检查格式"
        }`
      );
    }
  };

  const handlePushCloud = async () => {
    setSyncing(true);
    const res = await pushToSupabase(state);
    setStatusMsg(res.ok ? `✅ ${res.message}` : `❌ ${res.message}`);
    setSyncing(false);
  };

  const handlePullCloud = async () => {
    setSyncing(true);
    const res = await pullFromSupabase(
      state.settings.supabaseUrl,
      state.settings.supabaseAnonKey,
      state.settings.syncId
    );
    if (res.ok && res.state) {
      replaceState(res.state);
      setStatusMsg(`✅ ${res.message}`);
    } else {
      setStatusMsg(`❌ ${res.message}`);
    }
    setSyncing(false);
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="h-6 w-6 text-slate-700" />
          <span>设置中心 · 双保险同步 · 无限扩容题库导入器</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          所有密钥与学习进度均默认安全存储在你的浏览器本地（localStorage），支持免费 Supabase 云端同步与免代码 JSON 题库扩充。
        </p>
      </header>

      {statusMsg && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">
          {statusMsg}
        </div>
      )}

      {/* 1. Gemini API Key */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-amber-600" />
          <span>自由配置 Gemini AI 考官（可选）</span>
        </h2>
        <p className="text-xs text-slate-500">
          填入你自己的免费 Google Gemini API Key，即可在【TCF 写作/口语】中直连调用 AI 考官进行 20 分制精批与多轮追问；留空也可使用内置离线规则与范文对比。
        </p>
        <input
          type="password"
          value={state.settings.geminiApiKey}
          onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
          placeholder="AIzaSy..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
        />
      </section>

      {/* 2. Supabase Cloud Sync */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Cloud className="h-4 w-4 text-blue-600" />
          <span>Supabase 云端多端同步（可选双保险）</span>
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={state.settings.supabaseUrl}
            onChange={(e) => updateSettings({ supabaseUrl: e.target.value })}
            placeholder="Supabase URL (https://xxx.supabase.co)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
          />
          <input
            type="password"
            value={state.settings.supabaseAnonKey}
            onChange={(e) =>
              updateSettings({ supabaseAnonKey: e.target.value })
            }
            placeholder="Supabase Anon Key"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
          />
          <input
            type="text"
            value={state.settings.syncId}
            onChange={(e) => updateSettings({ syncId: e.target.value })}
            placeholder="同步 ID (如 my-nclc9)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={handlePushCloud}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            上传覆盖到云端
          </button>
          <button
            type="button"
            disabled={syncing}
            onClick={handlePullCloud}
            className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
          >
            从云端拉取恢复
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-[11px] text-slate-200">
{`-- 若启用 Supabase 同步，请在 Supabase SQL Editor 执行一次建表：
create table if not exists french_nclc9_progress (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);`}
        </pre>
      </section>

      {/* 3. Full JSON Backup Export / Import */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <FileJson className="h-4 w-4 text-emerald-600" />
          <span>全量学习存档导出 / 恢复 (.json)</span>
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            <span>一键导出学习存档 (.json)</span>
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            <span>选择 .json 存档恢复</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              if (confirm("确定要清空本地所有学习记录吗？此操作不可撤销。")) {
                resetProgress();
                setStatusMsg("已重置为初始状态。");
              }
            }}
            className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>重置本地进度</span>
          </button>
        </div>
      </section>

      {/* 4. Custom Vocab / TCF Pack Importer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              自定义 JSON 词库 / TCF 真题无限扩容导入器
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              当前已扩展：词汇 {state.customData.vocab?.length ?? 0} 条 · 听力{" "}
              {state.customData.listening?.length ?? 0} 篇 · 阅读{" "}
              {state.customData.reading?.length ?? 0} 篇
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadFile("french-nclc9-template.json", getCustomPackTemplate())
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span>下载标准格式模板 (.json)</span>
          </button>
        </div>

        <textarea
          rows={6}
          value={customJsonText}
          onChange={(e) => setCustomJsonText(e.target.value)}
          placeholder='粘贴符合模板格式的 JSON（包含 "vocab" / "listening" / "reading" 数组）...'
          className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono focus:border-blue-500 focus:outline-none"
        />
        <button
          type="button"
          disabled={!customJsonText.trim()}
          onClick={handleImportCustomPack}
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          解析并合并到题库
        </button>
      </section>
    </div>
  );
}
