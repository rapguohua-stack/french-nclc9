"use client";

import React, { useState } from "react";
import {
  AudioWaveform,
  CheckCircle2,
  Link2,
  Sparkles,
  SplitSquareHorizontal,
} from "lucide-react";
import {
  FRENCH_ALPHABET,
  LIAISON_EXAMPLES,
  MINIMAL_PAIRS,
  PHONETIC_ITEMS,
  SPECIAL_ACCENTS,
} from "@/data/phonetics";
import { MouthShapeSvg } from "@/components/SvgIllustrations";
import { SpeakButton } from "@/components/SpeakButton";
import { RecordCompareButton } from "@/components/RecordCompareButton";
import { useApp } from "@/components/AppProvider";
import { PhoneticItem } from "@/types";

type TabType = "ipa" | "alphabet" | "contrast" | "liaison";

export default function PhoneticsPage() {
  const { state, toggleIpaMastered, speak } = useApp();
  const [tab, setTab] = useState<TabType>("ipa");
  const [ipaFilter, setIpaFilter] = useState<"all" | PhoneticItem["category"]>("all");
  const [focusedIpaId, setFocusedIpaId] = useState<string | null>(null);

  // Blind listening quiz state for minimal pairs
  const [blindTarget, setBlindTarget] = useState<{
    pairId: string;
    answer: "A" | "B";
    word: string;
  } | null>(null);
  const [blindFeedback, setBlindFeedback] = useState<string | null>(null);

  const filteredIpa =
    ipaFilter === "all"
      ? PHONETIC_ITEMS
      : PHONETIC_ITEMS.filter((item) => item.category === ipaFilter);

  const masteredCount = state.masteredIpa.length;

  const jumpToIpa = (item: PhoneticItem) => {
    setTab("ipa");
    setIpaFilter("all");
    setFocusedIpaId(item.id);
    requestAnimationFrame(() => {
      const el = document.getElementById(`card-${item.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const startBlindTest = (mp: (typeof MINIMAL_PAIRS)[number]) => {
    const pick = Math.random() < 0.5 ? "A" : "B";
    const word =
      pick === "A" ? mp.wordA.split(" ")[0] : mp.wordB.split(" ")[0];
    setBlindTarget({ pairId: mp.id, answer: pick, word });
    setBlindFeedback(null);
    speak(word, `blind-${mp.id}`);
  };

  const answerBlindTest = (choice: "A" | "B") => {
    if (!blindTarget) return;
    if (choice === blindTarget.answer) {
      setBlindFeedback(`✅ 听辨正确！刚才播放的是 ${blindTarget.word}`);
    } else {
      setBlindFeedback(`❌ 听错了，刚才播放的是 ${blindTarget.word}，建议再对比听一遍`);
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <AudioWaveform className="h-6 w-6 text-blue-600" />
              <span>36 音标独立实验室（零基础巴黎原声地基）</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              完整收录 12 口腔元音 + 4 鼻化元音 + 3 半元音 + 17 辅音，支持纯音/音节 + 示范词双音频、SVG 舌位图与录音对比。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ipa" as const, label: "36 个音标实验室", icon: Sparkles },
              { id: "alphabet" as const, label: "26 字母 & 音符", icon: AudioWaveform },
              { id: "contrast" as const, label: "易混音对比 & 盲听", icon: SplitSquareHorizontal },
              { id: "liaison" as const, label: "联诵 & 省音弧线", icon: Link2 },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    tab === t.id
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 36 IPA Progress Wall */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold text-slate-800">
              36 音标掌握进度（{masteredCount} / 36）
            </span>
            <span className="text-[11px] text-slate-500">
              点击任意音标可直达精练卡片
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PHONETIC_ITEMS.map((item) => {
              const done = state.masteredIpa.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToIpa(item)}
                  className={`rounded-lg px-2 py-1 text-xs font-mono font-bold transition ${
                    done
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : focusedIpaId === item.id
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-blue-400"
                  }`}
                >
                  {item.symbol}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Tab 1: 36 IPA */}
      {tab === "ipa" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all" as const, label: `全部 (${PHONETIC_ITEMS.length})` },
              { id: "vowel" as const, label: "12 口腔元音" },
              { id: "nasal" as const, label: "4 鼻化元音" },
              { id: "combination" as const, label: "3 半元音" },
              { id: "consonant" as const, label: "17 辅音 & 小舌音" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setIpaFilter(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  ipaFilter === f.id
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIpa.map((item) => {
              const mastered = state.masteredIpa.includes(item.id);
              const isFocused = focusedIpaId === item.id;
              return (
                <div
                  key={item.id}
                  id={`card-${item.id}`}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition ${
                    isFocused
                      ? "border-blue-500 ring-2 ring-blue-200"
                      : mastered
                      ? "border-emerald-300 bg-emerald-50/20"
                      : "border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-extrabold text-blue-700 font-mono">
                            {item.symbol}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {item.nameZh}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {item.graphemes.map((g) => (
                            <span
                              key={g}
                              className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-100"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      </div>
                      <MouthShapeSvg shape={item.mouthShape} />
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600 bg-slate-50 rounded-xl p-2.5">
                      <strong className="text-slate-800">口诀：</strong>
                      {item.mnemonicZh}
                    </p>
                    {item.contrastTip && (
                      <p className="mt-2 text-[11px] font-medium text-rose-600">
                        ⚠️ {item.contrastTip}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="text-xs text-slate-600">
                      <span className="font-bold text-slate-900">
                        {item.exampleWord}
                      </span>
                      <span className="ml-1.5 font-mono text-slate-400">
                        {item.exampleIpa}
                      </span>
                      <span className="ml-1.5">· {item.exampleZh}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <SpeakButton
                        text={`pure:${item.id}`}
                        id={`ipa-pure-${item.id}`}
                        label="🔊 听纯音素（孤立单音）"
                      />
                      <SpeakButton
                        text={item.exampleWord}
                        id={`ipa-ex-${item.id}`}
                        label="📖 听示范单词"
                      />
                      <RecordCompareButton label="录音对比" />
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleIpaMastered(item.id)}
                      className={`w-full inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-semibold transition ${
                        mastered
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{mastered ? "已掌握该音标" : "标记为已掌握"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab 2: 26 Alphabet & Accents */}
      {tab === "alphabet" && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900 mb-3">
              26 个法语字母（点击听巴黎原声）
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
              {FRENCH_ALPHABET.map((a) => (
                <div
                  key={a.letter}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900">
                      {a.letter}
                    </span>
                    <span className="text-[11px] font-mono text-blue-600">
                      {a.ipa}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {a.tip}
                  </p>
                  <SpeakButton
                    text={a.letter.split(" ")[0].toLowerCase()}
                    id={`alpha-${a.letter}`}
                    label="朗读"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900 mb-3">
              法语特殊重音与连字（决定词义与发音）
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SPECIAL_ACCENTS.map((acc) => (
                <div
                  key={acc.char}
                  className="rounded-xl border border-slate-200 p-3.5 bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-rose-600">
                      {acc.char}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {acc.sound}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-800">
                    {acc.name}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
                    <span>例: {acc.example}</span>
                    <SpeakButton
                      text={acc.example.split(" ")[0].replace(",", "")}
                      id={`acc-${acc.char}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Minimal Pairs & Blind Test */}
      {tab === "contrast" && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {MINIMAL_PAIRS.map((mp) => (
            <div
              key={mp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {mp.title}
                </h3>
                <button
                  type="button"
                  onClick={() => startBlindTest(mp)}
                  className="shrink-0 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  🎧 盲听小测
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
                  <div className="text-xs font-mono font-bold text-blue-700">
                    {mp.ipaA}
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900">
                    {mp.wordA}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {mp.meaningA}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <SpeakButton
                      text={mp.wordA.split(" ")[0]}
                      id={`mp-a-${mp.id}`}
                    />
                    {blindTarget?.pairId === mp.id && (
                      <button
                        type="button"
                        onClick={() => answerBlindTest("A")}
                        className="rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        选 A
                      </button>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                  <div className="text-xs font-mono font-bold text-rose-700">
                    {mp.ipaB}
                  </div>
                  <div className="mt-1 text-base font-bold text-slate-900">
                    {mp.wordB}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {mp.meaningB}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <SpeakButton
                      text={mp.wordB.split(" ")[0]}
                      id={`mp-b-${mp.id}`}
                    />
                    {blindTarget?.pairId === mp.id && (
                      <button
                        type="button"
                        onClick={() => answerBlindTest("B")}
                        className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        选 B
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {blindTarget?.pairId === mp.id && blindFeedback && (
                <div className="rounded-xl bg-indigo-50 p-2.5 text-xs font-semibold text-indigo-900">
                  {blindFeedback}
                </div>
              )}
              <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5">
                💡 <strong>辨音秘诀：</strong>
                {mp.tipZh}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Tab 4: Liaison & Elision */}
      {tab === "liaison" && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {LIAISON_EXAMPLES.map((ex) => (
            <div
              key={ex.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    ex.type === "liaison"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {ex.type === "liaison" ? "联诵 Liaison" : "省音 Élision"}
                </span>
                <SpeakButton
                  text={ex.written.includes("→") ? ex.linkedDisplay : ex.written}
                  id={`li-${ex.id}`}
                />
              </div>

              <div className="rounded-xl bg-slate-50 p-4 text-center">
                <div className="text-2xl font-extrabold tracking-wide text-slate-900">
                  {ex.linkedDisplay}
                </div>
                {ex.type === "liaison" && (
                  <svg
                    viewBox="0 0 120 20"
                    className="mx-auto mt-1 h-4 w-28"
                    aria-hidden="true"
                  >
                    <path
                      d="M 20 2 Q 60 20 100 2"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <div className="mt-1 text-xs font-mono text-blue-600">
                  {ex.ipa} · {ex.meaningZh}
                </div>
              </div>

              <p className="text-xs text-slate-600">{ex.ruleZh}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
