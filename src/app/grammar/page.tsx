"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Dumbbell,
  GitBranch,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { GRAMMAR_STAGES } from "@/data/grammar";
import { VERB_LIST } from "@/data/verbs";
import { useApp } from "@/components/AppProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { AccentToolbar, insertAtCursor } from "@/components/AccentToolbar";
import { PronounKey, VerbTense } from "@/types";

const TENSES: VerbTense[] = [
  "présent",
  "passé composé",
  "imparfait",
  "futur simple",
  "conditionnel présent",
  "subjonctif présent",
];

const PRONOUNS: PronounKey[] = [
  "je",
  "tu",
  "il/elle",
  "nous",
  "vous",
  "ils/elles",
];

function normalizeAnswer(str: string): string {
  return str.trim().replace(/\s+/g, " ").toLowerCase();
}

export default function GrammarPage() {
  const {
    state,
    markGrammarCompleted,
    addVerbMistake,
    resolveVerbMistake,
    logActivity,
  } = useApp();

  const [tab, setTab] = useState<"tree" | "verbs">("tree");
  const [activeStageId, setActiveStageId] = useState<string>(
    GRAMMAR_STAGES[0].id
  );
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, string>>(
    {}
  );
  const [grammarChecked, setGrammarChecked] = useState<
    Record<string, "correct" | "wrong">
  >({});
  const activeGrammarInputRef = useRef<HTMLInputElement | null>(null);
  const [activeGrammarExId, setActiveGrammarExId] = useState<string | null>(
    null
  );

  // Verb Dojo state
  const [selectedVerbId, setSelectedVerbId] = useState<string>("all");
  const [selectedTense, setSelectedTense] = useState<VerbTense>("présent");
  const [quizIndex, setQuizIndex] = useState(0);
  const [verbInput, setVerbInput] = useState("");
  const [verbResult, setVerbResult] = useState<{
    checked: boolean;
    isCorrect: boolean;
    expected: string;
  } | null>(null);
  const verbInputRef = useRef<HTMLInputElement | null>(null);

  const activeStage =
    GRAMMAR_STAGES.find((s) => s.id === activeStageId) ?? GRAMMAR_STAGES[0];

  const verbDrillQueue = useMemo(() => {
    const pool =
      selectedVerbId === "all"
        ? VERB_LIST
        : VERB_LIST.filter((v) => v.id === selectedVerbId);
    const items: {
      verbId: string;
      infinitive: string;
      meaningZh: string;
      tense: VerbTense;
      pronoun: PronounKey;
      expected: string;
    }[] = [];
    for (const v of pool) {
      for (const p of PRONOUNS) {
        items.push({
          verbId: v.id,
          infinitive: v.infinitive,
          meaningZh: v.meaningZh,
          tense: selectedTense,
          pronoun: p,
          expected: v.tenses[selectedTense][p],
        });
      }
    }
    return items;
  }, [selectedVerbId, selectedTense]);

  const currentDrill =
    verbDrillQueue[quizIndex % Math.max(1, verbDrillQueue.length)];

  const handleCheckGrammarExercise = (
    exId: string,
    acceptable: string[]
  ) => {
    const userVal = normalizeAnswer(grammarAnswers[exId] ?? "");
    const ok = acceptable.some((a) => normalizeAnswer(a) === userVal);
    setGrammarChecked((prev) => ({
      ...prev,
      [exId]: ok ? "correct" : "wrong",
    }));
    if (ok) {
      const allEx = activeStage.exercises;
      const allNowCorrect = allEx.every((e) =>
        e.id === exId ? true : grammarChecked[e.id] === "correct"
      );
      if (allNowCorrect) {
        markGrammarCompleted(activeStage.id);
      }
    }
  };

  const handleCheckVerb = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentDrill) return;
    const isCorrect =
      normalizeAnswer(verbInput) === normalizeAnswer(currentDrill.expected);
    setVerbResult({
      checked: true,
      isCorrect,
      expected: currentDrill.expected,
    });
    if (isCorrect) {
      resolveVerbMistake(
        currentDrill.verbId,
        currentDrill.tense,
        currentDrill.pronoun
      );
    } else {
      addVerbMistake(
        currentDrill.verbId,
        currentDrill.tense,
        currentDrill.pronoun,
        currentDrill.expected
      );
      logActivity("动词变位纠错", 1);
    }
  };

  const nextVerbCard = () => {
    setVerbInput("");
    setVerbResult(null);
    setQuizIndex((i) => i + 1);
  };

  const colorBlockClass = (
    color: "blue" | "rose" | "emerald" | "amber" | "slate"
  ) => {
    switch (color) {
      case "blue":
        return "border-blue-300 bg-blue-50 text-blue-900";
      case "rose":
        return "border-rose-300 bg-rose-50 text-rose-900";
      case "emerald":
        return "border-emerald-300 bg-emerald-50 text-emerald-900";
      case "amber":
        return "border-amber-300 bg-amber-50 text-amber-900";
      default:
        return "border-slate-300 bg-slate-100 text-slate-900";
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <GitBranch className="h-6 w-6 text-indigo-600" />
              <span>语法骨架树 & 动词变位道场（A1 → C1）</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              6 阶段可视化语法通关 + 高频核心动词 6 大时态打字肌肉训练，错题自动进入重练队列。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("tree")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === "tree"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>6 阶语法通关树 ({state.grammarCompleted.length}/6)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("verbs")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === "verbs"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Dumbbell className="h-3.5 w-3.5" />
              <span>动词变位道场 ({state.verbMistakes.length} 错题)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tab 1: 6-Stage Grammar Tree */}
      {tab === "tree" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Left: Stage Tree Selector */}
          <div className="space-y-2.5">
            {GRAMMAR_STAGES.map((st) => {
              const done = state.grammarCompleted.includes(st.id);
              const active = st.id === activeStage.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStageId(st.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition ${
                    active
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-200 shadow-2xs"
                      : "border-slate-200 bg-white hover:border-indigo-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] text-white">
                        {st.stageNumber}
                      </span>
                      {st.level}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        已通关
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900">
                    {st.titleZh}
                  </div>
                  <div className="text-[11px] text-slate-500 italic">
                    {st.titleFr}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Stage Content & Exercises */}
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    第 {activeStage.stageNumber} 关 · {activeStage.level}
                  </span>
                  <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                    {activeStage.titleZh}
                  </h2>
                </div>
                {!state.grammarCompleted.includes(activeStage.id) && (
                  <button
                    type="button"
                    onClick={() => markGrammarCompleted(activeStage.id)}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    标记本关已掌握
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-600">{activeStage.summaryZh}</p>

              {/* Visual Formula Diagram */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  核心结构图解 · {activeStage.formulaTitle}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeStage.formulaBlocks.map((b, idx) => (
                    <React.Fragment key={b.label}>
                      <div
                        className={`rounded-xl border px-3 py-2 text-xs ${colorBlockClass(
                          b.color
                        )}`}
                      >
                        <div className="font-bold">{b.label}</div>
                        <div className="mt-0.5 font-mono text-[11px] opacity-90">
                          {b.example}
                        </div>
                      </div>
                      {idx < activeStage.formulaBlocks.length - 1 && (
                        <span className="text-slate-400 font-bold">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Key Rules */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">
                  核心规则与例句
                </h3>
                {activeStage.keyPoints.map((kp, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 p-3.5 bg-white"
                  >
                    <div className="text-xs font-semibold text-slate-800">
                      • {kp.rule}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                      <div>
                        <div className="text-sm font-semibold text-blue-900">
                          {kp.exampleFr}
                        </div>
                        <div className="text-xs text-slate-500">
                          {kp.exampleZh}
                        </div>
                      </div>
                      <SpeakButton
                        text={kp.exampleFr}
                        id={`gr-kp-${activeStage.id}-${i}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Exercises */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>随堂实战填空</span>
              </h3>

              {activeStage.exercises.map((ex) => {
                const status = grammarChecked[ex.id];
                const val = grammarAnswers[ex.id] ?? "";
                const acceptable = ex.acceptableAnswers ?? [ex.answer];

                return (
                  <div
                    key={ex.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50/40"
                  >
                    <div className="text-sm font-semibold text-slate-900">
                      {ex.question}
                    </div>
                    <div className="text-xs text-slate-500">
                      提示：{ex.hintZh}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={val}
                        onFocus={(e) => {
                          activeGrammarInputRef.current = e.currentTarget;
                          setActiveGrammarExId(ex.id);
                        }}
                        onChange={(e) =>
                          setGrammarAnswers((prev) => ({
                            ...prev,
                            [ex.id]: e.target.value,
                          }))
                        }
                        placeholder="输入法语答案..."
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleCheckGrammarExercise(ex.id, acceptable)
                        }
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                      >
                        提交核对
                      </button>
                    </div>

                    {status && (
                      <div
                        className={`rounded-lg p-2.5 text-xs ${
                          status === "correct"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        <div className="font-bold flex items-center gap-1.5">
                          {status === "correct" ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" /> 回答正确！
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" /> 标准答案：
                              {ex.answer}
                            </>
                          )}
                        </div>
                        <p className="mt-1">{ex.explanationZh}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              <AccentToolbar
                onInsert={(ch) => {
                  const targetId =
                    activeGrammarExId ?? activeStage.exercises[0]?.id;
                  if (!targetId) return;
                  insertAtCursor(
                    activeGrammarInputRef.current,
                    grammarAnswers[targetId] ?? "",
                    ch,
                    (next) =>
                      setGrammarAnswers((prev) => ({
                        ...prev,
                        [targetId]: next,
                      }))
                  );
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Verb Conjugation Dojo */}
      {tab === "verbs" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5">
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedVerbId}
                onChange={(e) => {
                  setSelectedVerbId(e.target.value);
                  setQuizIndex(0);
                  setVerbResult(null);
                  setVerbInput("");
                }}
                aria-label="选择训练动词"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="all">全部高频核心动词 (随机轮抽)</option>
                {VERB_LIST.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.infinitive} ({v.meaningZh})
                  </option>
                ))}
              </select>

              <select
                value={selectedTense}
                onChange={(e) => {
                  setSelectedTense(e.target.value as VerbTense);
                  setQuizIndex(0);
                  setVerbResult(null);
                  setVerbInput("");
                }}
                aria-label="选择训练时态"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
              >
                {TENSES.map((t) => (
                  <option key={t} value={t}>
                    时态: {t}
                  </option>
                ))}
              </select>
            </div>

            {currentDrill && (
              <form onSubmit={handleCheckVerb} className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-5 text-white">
                  <div className="flex items-center justify-between text-xs text-indigo-200">
                    <span>时态：{currentDrill.tense}</span>
                    <span>
                      第 {(quizIndex % verbDrillQueue.length) + 1} /{" "}
                      {verbDrillQueue.length} 题
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-baseline gap-3">
                    <span className="text-3xl font-extrabold">
                      {currentDrill.pronoun}
                    </span>
                    <span className="text-xl text-indigo-300">+</span>
                    <span className="text-2xl font-bold text-amber-300">
                      {currentDrill.infinitive}
                    </span>
                    <span className="text-sm text-slate-300">
                      ({currentDrill.meaningZh})
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    ref={verbInputRef}
                    type="text"
                    value={verbInput}
                    onChange={(e) => setVerbInput(e.target.value)}
                    placeholder="输入变位形式（如：suis / ai été / fasse）"
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base font-medium focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
                  >
                    核对答案
                  </button>
                  <button
                    type="button"
                    onClick={nextVerbCard}
                    className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
                  >
                    下一题 →
                  </button>
                </div>

                <AccentToolbar
                  onInsert={(ch) =>
                    insertAtCursor(
                      verbInputRef.current,
                      verbInput,
                      ch,
                      setVerbInput
                    )
                  }
                />

                {verbResult?.checked && (
                  <div
                    className={`rounded-xl border p-4 ${
                      verbResult.isCorrect
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">
                        {verbResult.isCorrect
                          ? "✅ 变位完全正确！"
                          : `❌ 正确变位：${currentDrill.pronoun} ${verbResult.expected}`}
                      </span>
                      <SpeakButton
                        text={`${currentDrill.pronoun.split("/")[0]} ${
                          verbResult.expected
                        }`}
                        id={`verb-res-${currentDrill.verbId}`}
                      />
                    </div>
                    {!verbResult.isCorrect && (
                      <div className="mt-2 text-xs">
                        <span>逐字对比：</span>
                        {verbResult.expected.split("").map((ch, idx) => {
                          const userCh = verbInput.trim()[idx];
                          const match =
                            userCh &&
                            userCh.toLowerCase() === ch.toLowerCase();
                          return (
                            <span
                              key={idx}
                              className={`inline-block font-mono text-sm font-bold px-0.5 ${
                                match
                                  ? "text-emerald-700"
                                  : "text-rose-600 underline decoration-2"
                              }`}
                            >
                              {ch === " " ? "\u00A0" : ch}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Right: Mistake Re-drill Queue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
              <RotateCcw className="h-4 w-4 text-rose-600" />
              <span>动词错题重练队列 ({state.verbMistakes.length})</span>
            </h3>
            {state.verbMistakes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                暂无错题！练错的动词变位会自动进入这里。
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {state.verbMistakes.map((m, idx) => (
                  <div
                    key={`${m.verbId}-${m.tense}-${m.pronoun}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {m.pronoun} · {m.verbId} ({m.tense})
                      </div>
                      <div className="text-rose-700 font-semibold mt-0.5">
                        正确答案：{m.expected}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVerbId(m.verbId);
                        setSelectedTense(m.tense);
                        setVerbInput("");
                        setVerbResult(null);
                      }}
                      className="rounded-lg bg-white border border-rose-200 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      去重练
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
