"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Flame,
  ListChecks,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { VOCAB_LIST } from "@/data/vocab";
import { TCF_NCLC_THRESHOLDS } from "@/data/tcf_exams";
import { POOL_TARGET_DATE, ROADMAP_STAGES } from "@/data/roadmap";
import { GUIDED_DAYS, GuidedDay } from "@/data/guidedCourse";
import { PHONETIC_ITEMS } from "@/data/phonetics";
import { isCardDue, todayISO } from "@/lib/srs";
import { TCFSkill } from "@/types";
import { SpeakButton } from "@/components/SpeakButton";
import { RecordCompareButton } from "@/components/RecordCompareButton";
import { MouthShapeSvg, VocabSceneSvg } from "@/components/SvgIllustrations";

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
  const {
    state,
    cefrStageLabel,
    updateNclcScores,
    logActivity,
    toggleRoadmapMilestone,
    completeGuidedDay,
    setCurrentDay,
    toggleIpaMastered,
  } = useApp();

  const [showScheduleDrawer, setShowScheduleDrawer] = useState(false);
  const [activeLesson, setActiveLesson] = useState<GuidedDay | null>(null);
  const [lessonStep, setLessonStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [lessonPassed, setLessonPassed] = useState(false);

  const currentGuidedDay = useMemo(() => {
    return (
      GUIDED_DAYS.find((d) => d.day === state.currentDay) ??
      GUIDED_DAYS[0]
    );
  }, [state.currentDay]);

  const daysUntilPool = useMemo(() => {
    const target = new Date(`${POOL_TARGET_DATE}T00:00:00`).getTime();
    const now = Date.now();
    return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
  }, []);

  const allVocab = useMemo(
    () => [...VOCAB_LIST, ...(state.customData.vocab ?? [])],
    [state.customData.vocab]
  );

  const dueCount = useMemo(
    () => allVocab.filter((v) => isCardDue(state.vocabProgress[v.id])).length,
    [allVocab, state.vocabProgress]
  );

  const scores = state.nclcScores;
  const minScore = Math.min(scores.CO, scores.CE, scores.EE, scores.EO);
  const weakestSkills = (Object.keys(scores) as TCFSkill[]).filter(
    (k) => scores[k] === minScore
  );

  const today = todayISO();
  const todayMinutes = state.checkins[today]?.minutes ?? 0;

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

  const openGuidedLesson = (dayObj: GuidedDay) => {
    setActiveLesson(dayObj);
    setLessonStep(1);
    setQuizAnswers({});
    setLessonPassed(false);
    setShowScheduleDrawer(false);
  };

  const handleSubmitLessonQuiz = () => {
    if (!activeLesson) return;
    const allCorrect = activeLesson.quiz.every(
      (q) => quizAnswers[q.id] === q.correctIndex
    );
    if (allCorrect) {
      setLessonPassed(true);
      completeGuidedDay(activeLesson.day);
      activeLesson.ipaIds.forEach((id) => {
        if (!state.masteredIpa.includes(id)) {
          toggleIpaMastered(id);
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with CEFR Badge & Pool Countdown */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-rose-600 p-5 sm:p-7 text-white shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                <Target className="h-3.5 w-3.5" />
                <span>当前段位：{cefrStageLabel}</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs font-semibold text-amber-100">
                距 2030.06.30 入池目标剩 {daysUntilPool} 天
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight">
              加拿大 EE 法语通道 · NCLC 9 冲刺指挥台
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-blue-100">
              全站纯正巴黎男声原声 MP3 · 36 音标地基 + 每日私教带学 + TCF/TEF 四科木桶追踪。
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

      {/* 保姆级每日私教带学课堂 (Core Mainline) */}
      <section className="rounded-2xl border-2 border-indigo-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                Day {currentGuidedDay.day} · 欧标 {currentGuidedDay.cefr}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                已完成 {state.completedDays.length} 天带学 · 待复习词 {dueCount} 个
              </span>
            </div>
            <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900">
              {currentGuidedDay.title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              {currentGuidedDay.focusZh}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openGuidedLesson(currentGuidedDay)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>开始今日带学（约 {currentGuidedDay.durationMin} 分钟）</span>
            </button>
            <button
              type="button"
              onClick={() => setShowScheduleDrawer(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ListChecks className="h-4 w-4" />
              <span>全部课表</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2026.12 - 2030.06 四阶段长期备考路线图 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              2026.12 – 2030.06 四阶段移民备考路线图
            </h2>
            <p className="text-xs text-slate-500">
              目标：2030 年 6 月 30 日前集齐 NCLC 9 + 本科毕业 + 1 年全职供应链工作经验正式入池（剩余 {daysUntilPool} 天）。
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            已完成里程碑 {state.roadmapMilestones.length} /{" "}
            {ROADMAP_STAGES.reduce((acc, s) => acc + s.milestones.length, 0)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ROADMAP_STAGES.map((stage) => (
            <div
              key={stage.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  {stage.phase} · {stage.period}
                </span>
                <span className="text-xs font-bold text-indigo-700">
                  {stage.cefrGoal}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {stage.title}
              </div>
              <p className="text-xs text-slate-500">{stage.summary}</p>
              <div className="space-y-1.5 pt-1">
                {stage.milestones.map((m) => {
                  const checked = state.roadmapMilestones.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRoadmapMilestone(m.id)}
                        className="mt-0.5 rounded border-slate-300 accent-emerald-600"
                      />
                      <span className={checked ? "line-through text-slate-400" : ""}>
                        {m.text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EE 法语通道四科木桶仪表盘 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span>EE 法语通道四科木桶进度（不取平均分，四科须全部达标）</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              当前木桶最短板：
              <span className="font-bold text-rose-600 ml-1">
                {weakestSkills.join(" / ")} (NCLC {minScore})
              </span>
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

      {/* GitHub 风格年度打卡热力图 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-600" />
            <span>学习打卡热力图（近 26 周）</span>
          </h2>
          <button
            type="button"
            onClick={() => logActivity("手动专注打卡", 10)}
            className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
          >
            +10 分钟打卡
          </button>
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

      {/* Schedule Drawer Modal */}
      {showScheduleDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                保姆级带学课表（Day 1 – Day 30）
              </h3>
              <button
                type="button"
                onClick={() => setShowScheduleDrawer(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2">
              {GUIDED_DAYS.map((d) => {
                const done = state.completedDays.includes(d.day);
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => {
                      setCurrentDay(d.day);
                      openGuidedLesson(d);
                    }}
                    className={`w-full text-left rounded-xl border p-3 transition flex items-center justify-between ${
                      done
                        ? "border-emerald-200 bg-emerald-50/40"
                        : d.day === state.currentDay
                        ? "border-indigo-400 bg-indigo-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-700">
                          {d.cefr}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {d.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {d.focusZh}
                      </p>
                    </div>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5-Step Guided Lesson Modal */}
      {activeLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  Day {activeLesson.day} · 欧标 {activeLesson.cefr} · 第 {lessonStep}/5 步
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {activeLesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLesson(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step Progress Pills */}
            <div className="grid grid-cols-5 gap-1.5 text-[11px] font-semibold">
              {[
                "① 热身",
                "② 私教精讲",
                "③ 核心词",
                "④ 影子跟读",
                "⑤ 通关测",
              ].map((lbl, idx) => {
                const sNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setLessonStep(sNum)}
                    className={`rounded-lg py-1.5 transition ${
                      lessonStep === sNum
                        ? "bg-indigo-600 text-white"
                        : lessonStep > sNum
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>

            {/* Step 1: Warmup */}
            {lessonStep === 1 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
                  <div className="font-bold mb-1">① 昨日复习热身与口腔准备</div>
                  <p className="text-xs leading-relaxed">
                    {activeLesson.warmupHintZh}
                  </p>
                </div>
                <div className="text-xs text-slate-600">
                  当前词汇待复习队列共有 <strong>{dueCount}</strong> 个词条。
                </div>
              </div>
            )}

            {/* Step 2: Coach Tip + IPA Mouth Diagrams */}
            {lessonStep === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-xs leading-relaxed text-indigo-950">
                  <strong>② 私教大白话精讲：</strong>
                  {activeLesson.coachTipZh}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeLesson.ipaIds
                    .map((id) => PHONETIC_ITEMS.find((p) => p.id === id))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p))
                    .map((ipa) => (
                      <div
                        key={ipa.id}
                        className="rounded-xl border border-slate-200 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-extrabold text-blue-700 font-mono">
                            {ipa.symbol}
                          </span>
                          <MouthShapeSvg shape={ipa.mouthShape} />
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {ipa.mnemonicZh}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <SpeakButton
                            text={`pure:${ipa.id}`}
                            id={`g-pure-${ipa.id}`}
                            label="🔊 纯音素"
                          />
                          <SpeakButton
                            text={ipa.exampleWord}
                            id={`g-ex-${ipa.id}`}
                            label="📖 示范词"
                          />
                          <RecordCompareButton label="录音" />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Step 3: Core Vocab */}
            {lessonStep === 3 && (
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-700">
                  ③ 图文双编码核心词带练（蓝=阳性，红=阴性）
                </div>
                {activeLesson.vocabIds
                  .map((id) => VOCAB_LIST.find((v) => v.id === id))
                  .filter((v): v is NonNullable<typeof v> => Boolean(v))
                  .map((v) => (
                    <div
                      key={v.id}
                      className={`rounded-xl border-2 p-3 flex items-center gap-3 ${
                        v.gender === "m"
                          ? "border-blue-500 bg-blue-50/30"
                          : "border-rose-500 bg-rose-50/30"
                      }`}
                    >
                      <VocabSceneSvg sceneType={v.sceneType} gender={v.gender} />
                      <div className="flex-1">
                        <div className="text-base font-bold text-slate-900">
                          {v.article} {v.word}{" "}
                          <span className="text-xs font-mono text-slate-400">
                            {v.ipa}
                          </span>
                        </div>
                        <div className="text-xs text-slate-700">{v.meaningZh}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <SpeakButton
                            text={`${v.article ?? ""} ${v.word}`.trim()}
                            id={`g-v-${v.id}`}
                          />
                          <RecordCompareButton label="跟读对比" />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Step 4: Shadowing */}
            {lessonStep === 4 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                  <div className="text-xs font-bold text-indigo-700">
                    ④ 句型搭建与 0.75x / 1.0x 影子跟读
                  </div>
                  <p className="text-lg font-bold text-slate-900">
                    {activeLesson.shadowSentenceFr}
                  </p>
                  <p className="text-xs text-slate-500">
                    {activeLesson.shadowSentenceZh}
                  </p>
                  {activeLesson.liaisonNoteZh && (
                    <p className="text-[11px] font-semibold text-blue-700">
                      🔗 联诵提示：{activeLesson.liaisonNoteZh}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <SpeakButton
                      text={activeLesson.shadowSentenceFr}
                      id={`g-sh-075-${activeLesson.day}`}
                      label="0.75x 慢速跟读"
                      rateOverride={0.75}
                    />
                    <SpeakButton
                      text={activeLesson.shadowSentenceFr}
                      id={`g-sh-100-${activeLesson.day}`}
                      label="1.0x 原速跟读"
                      rateOverride={1.0}
                    />
                    <RecordCompareButton label="🎤 录音对比" />
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: 3-Question Quiz */}
            {lessonStep === 5 && (
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-800">
                  ⑤ 3 道随堂通关测（全部答对即可解锁下一天）
                </div>
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-2"
                    >
                      <div className="text-xs font-bold text-slate-900">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {q.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: idx,
                              }))
                            }
                            className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                              chosen === idx
                                ? "border-indigo-600 bg-indigo-50 font-bold text-indigo-900"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {lessonPassed && (
                        <p className="text-[11px] text-emerald-700">
                          ✓ {q.explanationZh}
                        </p>
                      )}
                    </div>
                  );
                })}

                {lessonPassed ? (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center space-y-2">
                    <Sparkles className="mx-auto h-7 w-7 text-emerald-600" />
                    <div className="text-sm font-bold text-emerald-900">
                      🎉 恭喜通关 Day {activeLesson.day}！已自动解锁下一天并记录打卡。
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitLessonQuiz}
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    提交通关验收
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                disabled={lessonStep === 1}
                onClick={() =>
                  setLessonStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5)
                }
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40"
              >
                上一步
              </button>
              {lessonStep < 5 ? (
                <button
                  type="button"
                  onClick={() =>
                    setLessonStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5)
                  }
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  下一步 →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveLesson(null)}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  关闭课堂
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
