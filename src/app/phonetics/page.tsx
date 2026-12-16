"use client";

import React, { useState } from "react";
import { AudioWaveform, Link2, Sparkles, SplitSquareHorizontal } from "lucide-react";
import {
  FRENCH_ALPHABET,
  LIAISON_EXAMPLES,
  MINIMAL_PAIRS,
  PHONETIC_ITEMS,
  SPECIAL_ACCENTS,
} from "@/data/phonetics";
import { MouthShapeSvg } from "@/components/SvgIllustrations";
import { SpeakButton } from "@/components/SpeakButton";
import { PhoneticItem } from "@/types";

type TabType = "ipa" | "alphabet" | "contrast" | "liaison";

export default function PhoneticsPage() {
  const [tab, setTab] = useState<TabType>("ipa");
  const [ipaFilter, setIpaFilter] = useState<"all" | PhoneticItem["category"]>("all");

  const filteredIpa =
    ipaFilter === "all"
      ? PHONETIC_ITEMS
      : PHONETIC_ITEMS.filter((item) => item.category === ipaFilter);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <AudioWaveform className="h-6 w-6 text-blue-600" />
              <span>语音与拼读实验室（0 基础地基 · Day 1–30）</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              完整覆盖 26 字母、特殊音符、36 个法语 IPA 音标口腔舌位图、易混音对比与联诵省音弧线。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ipa" as const, label: "36 个音标 & 拼读", icon: Sparkles },
              { id: "alphabet" as const, label: "26 字母 & 音符", icon: AudioWaveform },
              { id: "contrast" as const, label: "易混音对比", icon: SplitSquareHorizontal },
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
      </header>

      {/* Tab 1: 36 IPA & Combinations */}
      {tab === "ipa" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all" as const, label: `全部 (${PHONETIC_ITEMS.length})` },
              { id: "vowel" as const, label: "口腔元音 (12)" },
              { id: "nasal" as const, label: "鼻化元音 (4)" },
              { id: "combination" as const, label: "半元音 & 组合 (3)" },
              { id: "consonant" as const, label: "辅音 & 小舌音 (17)" },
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
            {filteredIpa.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-blue-200 transition"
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

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      {item.exampleWord}
                    </span>
                    <span className="ml-1.5 text-xs font-mono text-slate-400">
                      {item.exampleIpa}
                    </span>
                    <span className="ml-2 text-xs text-slate-600">
                      {item.exampleZh}
                    </span>
                  </div>
                  <SpeakButton text={item.exampleWord} id={`ipa-${item.id}`} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 2: 26 Alphabet & Accents */}
      {tab === "alphabet" && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900 mb-3">
              26 个法语字母（点击听字母名称发音）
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

      {/* Tab 3: Minimal Pairs */}
      {tab === "contrast" && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {MINIMAL_PAIRS.map((mp) => (
            <div
              key={mp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <h3 className="text-base font-bold text-slate-900">{mp.title}</h3>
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
                  <div className="mt-2">
                    <SpeakButton
                      text={mp.wordA.split(" ")[0]}
                      id={`mp-a-${mp.id}`}
                    />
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
                  <div className="mt-2">
                    <SpeakButton
                      text={mp.wordB.split(" ")[0]}
                      id={`mp-b-${mp.id}`}
                    />
                  </div>
                </div>
              </div>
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

              {/* Visual SVG Liaison Arc */}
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
