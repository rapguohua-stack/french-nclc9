"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flame,
  Target,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { VOCAB_LIST } from "@/data/vocab";
import { TCF_NCLC_THRESHOLDS } from "@/data/tcf_exams";
import { isCardDue, todayISO } from "@/lib/srs";
import { TCFSkill } from "@/types";

const SKILL_META: Record<
  TCFSkill,
  { name: string; full: string; href: string; nclc9Req: string }
> = {
  CO: { name: "听力 CO", full: "Compréhension orale", href: "/tcf", nclc9Req: "523–548" },
  CE: { name: "阅读 CE", full: "Compréhension écrite", href: "/tcf", nclc9Req: "524–548" },
  EE: { name: "写作 EE", full: "Expression écrite", href: "/tcf", nclc9Req: "14–15 / 20" },
  EO: { name: "口语 EO", full: "Expression orale", href: "/tcf", nclc9Req: "14–15 / 20" },
};

export default function DashboardPage() {
  const { state, updateNclcScores, logActivity } = useApp();

  const allVocab = useMemo(
    () => [...VOCAB_LIST, ...(state.customData.vocab ?? [])],
    [state.customData.vocab]
  );

  const dueCount = useMemo(
    () => allVocab.filter((v) => isCardDue(state.vocabProgress[v.id])).length,
    [allVocab, state.vocabProgress]
  );

  const masteredCount = useMemo(
    () =>
      Object.values(state.vocabProgress).filter((p) => p.status === "mastered")
        .length,
    [state.vocabProgress]
  );

  const scores = state.nclcScores;
  const minScore = Math.min(scores.CO, scores.CE, scores.EE, scores.EO);
  const weakestSkills = (Object.keys(scores) as TCFSkill[]).filter(
    (k) => scores[k] === minScore
  );

  const today = todayISO();
  const todayCheckin = state.checkins[today];
  const todayMinutes = todayCheckin?.minutes ?? 0;

  // Generate 26 weeks (182 days) GitHub-style heatmap ending today
  const heatmapDays = useMemo(() => {
    const days: { date: string; minutes: number }[] = [];
    const now = new Date();
    for (let i = 181; i >= 0; i--) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - i);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(dt.getDate()).padStart(2, "0")}`;
      days.push({
        date: iso,
        minutes: state.checkins[iso]?.minutes ?? 0,
      });
    }
    return days;
  }, [state.checkins]);

  const totalCheckinDays = Object.values(state.checkins).filter(
    (c) => c.minutes > 0
  ).length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-rose-600 p-5 sm:p-7 text-white shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Target className="h-3.5 w-3.5" />
              <span>加拿大 Express Entry · TCF Canada NCLC 9 冲刺</span>
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight">
              每日指挥台 & 移民木桶仪表盘
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              木桶效应决定 EE 加分：四科全部 ≥ NCLC 7 才算过线，全部 ≥ NCLC 9 拿满法语加分。
            </p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-center rounded-xl bg-white/15 px-4 py-3 backdrop-blur-xs">
            <Flame className="h-6 w-6 text-amber-300" />
            <div>
              <div className="text-xs text-blue-100">今日专注 / 累计打卡</div>
              <div className="text-lg font-bold">
                {todayMinutes} 分钟 · {totalCheckinDays} 天
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 四维目标追踪卡 (木桶仪表盘) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span>TCF Canada 四维木桶进度（NCLC 4–12 自评/模考）</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              当前木桶短板：
              <span className="font-bold text-rose-600 ml-1">
                {weakestSkills.join(" / ")} (NCLC {minScore})
              </span>
              ，建议优先爆破短板科目。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <span className="rounded-md bg-amber-50 px-2 py-1 text-amber-700 border border-amber-200">
              NCLC 7 底线
            </span>
            <span className="rounded-md bg-blue-50 px-2 py-1 text-blue-700 border border-blue-200">
              NCLC 8 稳妥
            </span>
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700 border border-emerald-200">
              NCLC 9 目标
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(SKILL_META) as TCFSkill[]).map((skill) => {
            const meta = SKILL_META[skill];
            const val = scores[skill];
            const isWeakest = weakestSkills.includes(skill);
            const pct = Math.min(100, Math.round((val / 10) * 100));

            return (
              <div
                key={skill}
                className={`rounded-xl border p-4 transition ${
                  isWeakest
                    ? "border-rose-300 bg-rose-50/50 ring-1 ring-rose-200"
                    : "border-slate-200 bg-slate-50/40"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {meta.name}
                    </div>
                    <div className="text-[11px] text-slate-500">{meta.full}</div>
                  </div>
                  {isWeakest && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <AlertTriangle className="h-3 w-3" />
                      最短板
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-slate-900">
                    NCLC {val}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    NCLC 9 需 {meta.nclc9Req}
                  </span>
                </div>

                {/* Progress bar with NCLC 7 / 9 markers */}
                <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      val >= 9
                        ? "bg-emerald-500"
                        : val >= 7
                        ? "bg-blue-600"
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <input
                    type="range"
                    min={4}
                    max={12}
                    value={val}
                    aria-label={`${meta.name} NCLC 等级调整`}
                    onChange={(e) =>
                      updateNclcScores({ [skill]: Number(e.target.value) })
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <Link
                    href={meta.href}
                    className="shrink-0 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    专项→
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Official TCF Canada Score Reference Table */}
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3 py-2 font-semibold">移民目标等级</th>
                <th className="px-3 py-2 font-semibold">听力 (CO)</th>
                <th className="px-3 py-2 font-semibold">阅读 (CE)</th>
                <th className="px-3 py-2 font-semibold">写作 (EE)</th>
                <th className="px-3 py-2 font-semibold">口语 (EO)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {TCF_NCLC_THRESHOLDS.map((row) => (
                <tr key={row.nclc} className={row.nclc === 9 ? "bg-emerald-50/40 font-semibold" : ""}>
                  <td className="px-3 py-2 text-slate-900">{row.label}</td>
                  <td className="px-3 py-2 text-slate-700">{row.CO}</td>
                  <td className="px-3 py-2 text-slate-700">{row.CE}</td>
                  <td className="px-3 py-2 text-slate-700">{row.EE}</td>
                  <td className="px-3 py-2 text-slate-700">{row.EO}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 每日 30 分钟通关流 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              每日 30 分钟通关流
            </h2>
            <button
              type="button"
              onClick={() => logActivity("手动专注打卡", 10)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition active:scale-95"
            >
              +10 分钟专注打卡
            </button>
          </div>

          <div className="space-y-3">
            <Link
              href="/vocab"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/40 transition"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  1
                </span>
                <div>
                  <div className="font-semibold text-slate-900">
                    昨日到期词 / 错题抽测（10 分钟）
                  </div>
                  <div className="text-xs text-slate-500">
                    待复习词条: <strong className="text-blue-700">{dueCount}</strong> 个 ·
                    已掌握: <strong className="text-emerald-700">{masteredCount}</strong> 个 ·
                    动词错题: <strong className="text-rose-600">{state.verbMistakes.length}</strong> 条
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              href="/grammar"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  2
                </span>
                <div>
                  <div className="font-semibold text-slate-900">
                    今日主线新学：语法树 & 动词肌肉训练（10 分钟）
                  </div>
                  <div className="text-xs text-slate-500">
                    已完成语法关卡: {state.grammarCompleted.length} / 6 关（零基础可先去语音实验室）
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              href="/tcf"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-rose-300 hover:bg-rose-50/40 transition"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-700">
                  3
                </span>
                <div>
                  <div className="font-semibold text-slate-900">
                    听写 / 造句 / 口语实战（10 分钟）
                  </div>
                  <div className="text-xs text-slate-500">
                    盲听逐词纠错 + TCF 写作红绿灯 + 口语三关倒计时模拟
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>
        </div>

        {/* 今日完成清单 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-3">
              今日已记录任务
            </h2>
            {todayCheckin?.tasksCompleted.length ? (
              <ul className="space-y-2">
                {todayCheckin.tasksCompleted.map((task) => (
                  <li
                    key={task}
                    className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                今天还没有学习记录，点击左侧任意模块开始你的 30 分钟通关吧！
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>今日目标：{state.settings.dailyGoalMinutes} 分钟</span>
            <span className="font-semibold text-blue-600">
              已完成 {Math.min(100, Math.round((todayMinutes / state.settings.dailyGoalMinutes) * 100))}%
            </span>
          </div>
        </div>
      </section>

      {/* GitHub 风格年度打卡热力图 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-600" />
            <span>学习打卡热力图（近 26 周）</span>
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>少</span>
            <span className="h-3 w-3 rounded-xs bg-slate-100 border border-slate-200" />
            <span className="h-3 w-3 rounded-xs bg-emerald-200" />
            <span className="h-3 w-3 rounded-xs bg-emerald-400" />
            <span className="h-3 w-3 rounded-xs bg-emerald-600" />
            <span>多</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-flow-col grid-rows-7 gap-1 w-max">
            {heatmapDays.map((d) => {
              let color = "bg-slate-100 border border-slate-200/70";
              if (d.minutes >= 30) color = "bg-emerald-600";
              else if (d.minutes >= 15) color = "bg-emerald-400";
              else if (d.minutes > 0) color = "bg-emerald-200";
              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.minutes} 分钟`}
                  className={`h-3.5 w-3.5 rounded-xs ${color}`}
                />
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
