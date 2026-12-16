"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Filter,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { VOCAB_LIST } from "@/data/vocab";
import { isCardDue } from "@/lib/srs";
import { VocabSceneSvg } from "@/components/SvgIllustrations";
import { SpeakButton } from "@/components/SpeakButton";
import { CEFRLevel, Gender, VocabItem } from "@/types";

export default function VocabPage() {
  const { state, rateVocab } = useApp();
  const [mode, setMode] = useState<"review" | "browse">("review");
  const [revealed, setRevealed] = useState(false);
  const [levelFilter, setLevelFilter] = useState<"ALL" | CEFRLevel>("ALL");
  const [genderFilter, setGenderFilter] = useState<"ALL" | Gender>("ALL");
  const [onlyMistakes, setOnlyMistakes] = useState(false);

  const allVocab: VocabItem[] = useMemo(
    () => [...VOCAB_LIST, ...(state.customData.vocab ?? [])],
    [state.customData.vocab]
  );

  const dueCards = useMemo(
    () => allVocab.filter((v) => isCardDue(state.vocabProgress[v.id])),
    [allVocab, state.vocabProgress]
  );

  const currentCard = dueCards[0] ?? null;

  const filteredBrowse = useMemo(() => {
    return allVocab.filter((v) => {
      if (levelFilter !== "ALL" && v.level !== levelFilter) return false;
      if (genderFilter !== "ALL" && v.gender !== genderFilter) return false;
      if (onlyMistakes) {
        const p = state.vocabProgress[v.id];
        if (!p || p.lapses === 0) return false;
      }
      return true;
    });
  }, [allVocab, levelFilter, genderFilter, onlyMistakes, state.vocabProgress]);

  const getGenderStyle = (gender: Gender) => {
    if (gender === "m") {
      return {
        border: "border-blue-600 ring-1 ring-blue-100",
        badge: "bg-blue-700 text-white",
        label: "阳性 Masculin (le / un)",
      };
    }
    if (gender === "f") {
      return {
        border: "border-rose-500 ring-1 ring-rose-100",
        badge: "bg-rose-600 text-white",
        label: "阴性 Féminin (la / une)",
      };
    }
    return {
      border: "border-slate-300",
      badge: "bg-slate-600 text-white",
      label: "中性/无性",
    };
  };

  const handleRate = (rating: "forgot" | "fuzzy" | "instant") => {
    if (!currentCard) return;
    rateVocab(currentCard.id, rating);
    setRevealed(false);
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-blue-600" />
              <span>图文双编码 + 抗遗忘词库（A1 → C1）</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              深海蓝 = 阳性 (le/un)，珊瑚红 = 阴性 (la/une)；内置本地矢量场景图、英语同源词与 SM-2 间隔重复算法。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("review")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                mode === "review"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              抗遗忘复习 ({dueCards.length})
            </button>
            <button
              type="button"
              onClick={() => setMode("browse")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                mode === "browse"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              全量词库 & 错词本 ({allVocab.length})
            </button>
          </div>
        </div>
      </header>

      {/* Mode 1: Spaced Repetition Review */}
      {mode === "review" && (
        <section className="mx-auto max-w-2xl">
          {currentCard ? (
            (() => {
              const gStyle = getGenderStyle(currentCard.gender);
              const prog = state.vocabProgress[currentCard.id];
              return (
                <div
                  className={`rounded-2xl border-2 bg-white p-5 sm:p-6 shadow-sm transition-all ${gStyle.border}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${gStyle.badge}`}
                      >
                        {gStyle.label}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {currentCard.level} · {currentCard.category}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      待复习剩余 {dueCards.length} 词
                      {prog ? ` · 已复习 ${prog.repetitions} 次` : " · 新词"}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-slate-50/80 p-4">
                    <VocabSceneSvg
                      sceneType={currentCard.sceneType}
                      gender={currentCard.gender}
                    />
                    <div className="flex-1 text-center sm:text-left">
                      <div className="text-3xl font-extrabold tracking-tight text-slate-900">
                        {currentCard.article && (
                          <span className="mr-1.5 text-xl font-semibold text-slate-500">
                            {currentCard.article}
                          </span>
                        )}
                        {currentCard.word}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="text-sm font-mono text-slate-500">
                          {currentCard.ipa}
                        </span>
                        <SpeakButton
                          text={
                            currentCard.article
                              ? `${currentCard.article} ${currentCard.word}`
                              : currentCard.word
                          }
                          id={`rev-${currentCard.id}`}
                          size="md"
                        />
                      </div>
                    </div>
                  </div>

                  {!revealed ? (
                    <div className="mt-6 text-center">
                      <button
                        type="button"
                        onClick={() => setRevealed(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition active:scale-95"
                      >
                        <Eye className="h-4 w-4" />
                        <span>显示释义、同源词与例句</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                      <div>
                        <div className="text-xl font-bold text-slate-900">
                          {currentCard.meaningZh}
                        </div>
                        <div className="text-xs text-slate-500">
                          EN: {currentCard.meaningEn}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                        {currentCard.cognate && (
                          <div className="rounded-xl bg-indigo-50/70 p-2.5 text-indigo-900">
                            <strong>英语同源词：</strong>
                            {currentCard.cognate}
                          </div>
                        )}
                        {currentCard.genderRule && (
                          <div className="rounded-xl bg-amber-50/70 p-2.5 text-amber-900">
                            <strong>词尾规律：</strong>
                            {currentCard.genderRule}
                          </div>
                        )}
                      </div>

                      {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-semibold text-slate-600">
                            TCF 同义替换：
                          </span>
                          {currentCard.synonyms.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 border border-emerald-200"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900">
                            {currentCard.exampleFr}
                          </p>
                          <SpeakButton
                            text={currentCard.exampleFr}
                            id={`ex-${currentCard.id}`}
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {currentCard.exampleZh}
                        </p>
                      </div>

                      {/* 3 Rating Buttons */}
                      <div className="grid grid-cols-3 gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => handleRate("forgot")}
                          className="rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs sm:text-sm font-bold text-rose-700 hover:bg-rose-100 transition active:scale-95"
                        >
                          忘了 (重练)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRate("fuzzy")}
                          className="rounded-xl border border-amber-200 bg-amber-50 py-3 text-xs sm:text-sm font-bold text-amber-800 hover:bg-amber-100 transition active:scale-95"
                        >
                          模糊 (1–2天)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRate("instant")}
                          className="rounded-xl border border-emerald-200 bg-emerald-600 py-3 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition active:scale-95"
                        >
                          秒答 (拉长间隔)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                今日到期词汇已全部通关！
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                你可以切换到「全量词库」自由浏览，或在【设置中心】导入更多自定义词库。
              </p>
              <button
                type="button"
                onClick={() => setMode("browse")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>浏览全量词库</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Mode 2: Browse & Filter */}
      {mode === "browse" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <Filter className="h-4 w-4 text-slate-400 mr-1" />
            {(["ALL", "A1", "A2", "B1", "B2", "C1"] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  levelFilter === lv
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {lv === "ALL" ? "全级别" : lv}
              </button>
            ))}
            <span className="mx-1 text-slate-300">|</span>
            {(["ALL", "m", "f"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  genderFilter === g
                    ? g === "m"
                      ? "bg-blue-700 text-white"
                      : g === "f"
                      ? "bg-rose-600 text-white"
                      : "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {g === "ALL" ? "全性别" : g === "m" ? "阳性 (蓝)" : "阴性 (红)"}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyMistakes((v) => !v)}
              className={`ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold ${
                onlyMistakes
                  ? "bg-rose-600 text-white"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>只看错词本</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredBrowse.map((item) => {
              const gStyle = getGenderStyle(item.gender);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-2 bg-white p-4 shadow-2xs ${gStyle.border}`}
                >
                  <div className="flex items-start gap-3">
                    <VocabSceneSvg
                      sceneType={item.sceneType}
                      gender={item.gender}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="truncate text-lg font-bold text-slate-900">
                          {item.article ? `${item.article} ` : ""}
                          {item.word}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${gStyle.badge}`}
                        >
                          {item.gender === "m" ? "阳" : item.gender === "f" ? "阴" : "-"} · {item.level}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-400">
                        {item.ipa}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-800">
                        {item.meaningZh}
                      </div>
                      {item.cognate && (
                        <div className="mt-1 text-[11px] text-indigo-700">
                          同源词: {item.cognate}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-600 truncate">
                      {item.exampleFr}
                    </p>
                    <SpeakButton text={item.exampleFr} id={`br-${item.id}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
