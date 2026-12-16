"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpenCheck,
  Eye,
  EyeOff,
  Headphones,
  Mic,
  MicOff,
  PenTool,
  Repeat,
  Send,
  Timer,
} from "lucide-react";
import {
  LISTENING_ITEMS,
  READING_ITEMS,
  SPEAKING_PROMPTS,
  WRITING_PROMPTS,
} from "@/data/tcf_exams";
import { useApp } from "@/components/AppProvider";
import { SpeakButton } from "@/components/SpeakButton";
import { AccentToolbar, insertAtCursor } from "@/components/AccentToolbar";
import {
  countFrenchWords,
  evaluateWriting,
  sendSpeakingTurn,
  WritingEvaluation,
} from "@/lib/ai";

type TcfTab = "CO" | "CE" | "EE" | "EO";

function tokenizeWords(s: string): string[] {
  return s
    .trim()
    .replace(/[.,!?;:«»"()]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export default function TcfPage() {
  const { state, speak, stopTts, logActivity } = useApp();
  const [tab, setTab] = useState<TcfTab>("CO");

  // --- CO State ---
  const allListening = useMemo(
    () => [...LISTENING_ITEMS, ...(state.customData.listening ?? [])],
    [state.customData.listening]
  );
  const [coIndex, setCoIndex] = useState(0);
  const [maskText, setMaskText] = useState(true);
  const [loopSentenceId, setLoopSentenceId] = useState<string | null>(null);
  const [dicteeInputs, setDicteeInputs] = useState<Record<string, string>>({});
  const [dicteeChecked, setDicteeChecked] = useState<Record<string, boolean>>({});
  const [coQuizChoice, setCoQuizChoice] = useState<number | null>(null);
  const activeDicteeRef = useRef<HTMLInputElement | null>(null);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);

  const currentCo = allListening[coIndex] ?? allListening[0];

  useEffect(() => {
    if (!loopSentenceId || !currentCo) return;
    const target = currentCo.sentences.find((s) => s.id === loopSentenceId);
    if (!target) return;
    speak(target.fr, `loop-${target.id}`);
    const timer = setInterval(() => {
      speak(target.fr, `loop-${target.id}`);
    }, Math.max(4000, target.fr.length * 95));
    return () => {
      clearInterval(timer);
      stopTts();
    };
  }, [loopSentenceId, currentCo, speak, stopTts]);

  // --- CE State ---
  const allReading = useMemo(
    () => [...READING_ITEMS, ...(state.customData.reading ?? [])],
    [state.customData.reading]
  );
  const [ceIndex, setCeIndex] = useState(0);
  const [hlSubject, setHlSubject] = useState(true);
  const [hlVerb, setHlVerb] = useState(true);
  const [hlConnector, setHlConnector] = useState(true);
  const [ceAnswers, setCeAnswers] = useState<Record<string, number>>({});

  const currentCe = allReading[ceIndex] ?? allReading[0];

  // --- EE State ---
  const [eeIndex, setEeIndex] = useState(0);
  const [essay, setEssay] = useState("");
  const [eeLoading, setEeLoading] = useState(false);
  const [eeResult, setEeResult] = useState<WritingEvaluation | null>(null);
  const essayRef = useRef<HTMLTextAreaElement | null>(null);

  const currentEe = WRITING_PROMPTS[eeIndex] ?? WRITING_PROMPTS[0];
  const wordCount = countFrenchWords(essay);
  const isWordCountOk =
    wordCount >= currentEe.minWords && wordCount <= currentEe.maxWords;

  const handleEvaluateEssay = async () => {
    if (!essay.trim()) return;
    setEeLoading(true);
    const res = await evaluateWriting(
      currentEe,
      essay,
      state.settings.geminiApiKey
    );
    setEeResult(res);
    setEeLoading(false);
    logActivity(`TCF 写作 Tâche ${currentEe.tache}`, 10);
  };

  // --- EO State ---
  const [eoIndex, setEoIndex] = useState(0);
  const currentEo = SPEAKING_PROMPTS[eoIndex] ?? SPEAKING_PROMPTS[0];
  const [timerPhase, setTimerPhase] = useState<"idle" | "prep" | "speak">("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [eoInput, setEoInput] = useState("");
  const [eoHistory, setEoHistory] = useState<
    { role: "user" | "examiner"; text: string; feedbackZh?: string }[]
  >([]);
  const [eoSending, setEoSending] = useState(false);
  const eoInputRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (timerPhase === "idle") return;
    if (secondsLeft <= 0) {
      if (timerPhase === "prep") {
        setTimerPhase("speak");
        setSecondsLeft(currentEo.speakSeconds);
      } else {
        setTimerPhase("idle");
      }
      return;
    }
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [timerPhase, secondsLeft, currentEo.speakSeconds]);

  const startEoTimer = () => {
    if (currentEo.prepSeconds > 0) {
      setTimerPhase("prep");
      setSecondsLeft(currentEo.prepSeconds);
    } else {
      setTimerPhase("speak");
      setSecondsLeft(currentEo.speakSeconds);
    }
  };

  const toggleSpeechRecognition = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }>>;
        }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }>>;
        }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      alert(
        "当前浏览器不支持 Web SpeechRecognition，请使用 Chrome/Edge 或直接在下方输入法语文本。"
      );
      return;
    }
    const rec = new SR();
    rec.lang = "fr-FR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setEoInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
    };
    rec.onerror = () => setIsRecording(false);
    rec.onend = () => setIsRecording(false);
    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
  };

  const handleSendEoTurn = async () => {
    const trimmed = eoInput.trim();
    if (!trimmed) return;
    setEoSending(true);
    const nextHist = [...eoHistory, { role: "user" as const, text: trimmed }];
    setEoHistory(nextHist);
    setEoInput("");
    const res = await sendSpeakingTurn(
      currentEo,
      nextHist,
      trimmed,
      state.settings.geminiApiKey
    );
    setEoHistory([
      ...nextHist,
      { role: "examiner", text: res.replyFr, feedbackZh: res.feedbackZh },
    ]);
    speak(res.replyFr, `eo-reply-${Date.now()}`);
    setEoSending(false);
    logActivity(`TCF 口语 Tâche ${currentEo.tache}`, 5);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-6 w-6 text-rose-600" />
              <span>EE 法语通道考场（TCF / TEF Canada 专项爆破）</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              TCF Canada 全长约 2 小时 47 分钟：CO 听力（39 题 / 35 分钟）· CE 阅读（39 题 / 60 分钟）· EE 写作（60 分钟 / 3 篇）· EO 口语（12 分钟 / 3 关）。
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: "CO" as const, label: "CO 听力", icon: Headphones },
              { id: "CE" as const, label: "CE 阅读", icon: BookOpenCheck },
              { id: "EE" as const, label: "EE 写作", icon: PenTool },
              { id: "EO" as const, label: "EO 口语", icon: Mic },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    tab === t.id
                      ? "bg-rose-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 1. CO 听力精听与听写舱 */}
      {tab === "CO" && currentCo && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap gap-2">
              {allListening.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCoIndex(idx);
                    setLoopSentenceId(null);
                    setCoQuizChoice(null);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    idx === coIndex
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  [{item.level}] {item.title}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMaskText((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {maskText ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{maskText ? "显示原文（当前盲听遮罩）" : "开启盲听遮罩"}</span>
            </button>
          </div>

          <div className="space-y-4">
            {currentCo.sentences.map((s, idx) => {
              const userVal = dicteeInputs[s.id] ?? "";
              const isChecked = dicteeChecked[s.id];
              const expectedWords = tokenizeWords(s.fr);
              const userWords = tokenizeWords(userVal);

              return (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      第 {idx + 1} 句 · 精听听写
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SpeakButton
                        text={s.fr}
                        id={`co-075-${s.id}`}
                        label="0.75x 慢速"
                        rateOverride={0.75}
                      />
                      <SpeakButton
                        text={s.fr}
                        id={`co-100-${s.id}`}
                        label="1.0x 原速"
                        rateOverride={1.0}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLoopSentenceId((prev) =>
                            prev === s.id ? null : s.id
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                          loopSentenceId === s.id
                            ? "border-indigo-500 bg-indigo-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Repeat className="h-3 w-3" />
                        <span>{loopSentenceId === s.id ? "停止循环" : "单句循环"}</span>
                      </button>
                    </div>
                  </div>

                  {!maskText ? (
                    <div className="rounded-xl bg-slate-50 p-3 text-sm">
                      <p className="font-semibold text-slate-900">{s.fr}</p>
                      <p className="mt-1 text-xs text-slate-500">{s.zh}</p>
                      {s.keyVocab && (
                        <p className="mt-1 text-[11px] font-medium text-blue-700">
                          核心词：{s.keyVocab}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-3 text-center text-xs text-slate-400">
                      盲听模式已开启：请先听音并在下方听写，核对后可点击右上角显示原文。
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={userVal}
                      onFocus={(e) => {
                        activeDicteeRef.current = e.currentTarget;
                        setActiveSentenceId(s.id);
                      }}
                      onChange={(e) =>
                        setDicteeInputs((prev) => ({
                          ...prev,
                          [s.id]: e.target.value,
                        }))
                      }
                      placeholder="在这里听写你听到的法语句子..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDicteeChecked((prev) => ({ ...prev, [s.id]: true }));
                        logActivity("CO 听写核对", 2);
                      }}
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      逐词比对
                    </button>
                  </div>

                  {isChecked && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500">
                        逐词核对（绿色=完全正确，橙色=重音符号有误，红色=漏词/拼错）：
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-sm">
                        {expectedWords.map((ew, wIdx) => {
                          const uw = userWords[wIdx] ?? "";
                          const exact = uw.toLowerCase() === ew.toLowerCase();
                          const accentOnlyDiff =
                            !exact &&
                            stripAccents(uw.toLowerCase()) ===
                              stripAccents(ew.toLowerCase());
                          return (
                            <span
                              key={wIdx}
                              className={`rounded-md px-1.5 py-0.5 font-semibold ${
                                exact
                                  ? "bg-emerald-100 text-emerald-800"
                                  : accentOnlyDiff
                                  ? "bg-amber-100 text-amber-800 underline"
                                  : "bg-rose-100 text-rose-700 underline"
                              }`}
                            >
                              {ew}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <AccentToolbar
              onInsert={(ch) => {
                const sid = activeSentenceId ?? currentCo.sentences[0]?.id;
                if (!sid) return;
                insertAtCursor(
                  activeDicteeRef.current,
                  dicteeInputs[sid] ?? "",
                  ch,
                  (next) =>
                    setDicteeInputs((prev) => ({ ...prev, [sid]: next }))
                );
              }}
            />

            {/* CO Comprehension Question */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
              <div className="text-sm font-bold text-slate-900">
                真题理解自测：{currentCo.question}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {currentCo.options.map((opt, idx) => {
                  const chosen = coQuizChoice === idx;
                  const isCorrect = idx === currentCo.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCoQuizChoice(idx)}
                      className={`rounded-xl border p-3 text-left text-xs font-medium transition ${
                        coQuizChoice === null
                          ? "border-slate-200 hover:border-blue-300 hover:bg-blue-50/40"
                          : isCorrect
                          ? "border-emerald-400 bg-emerald-50 text-emerald-900 font-bold"
                          : chosen
                          ? "border-rose-400 bg-rose-50 text-rose-900"
                          : "border-slate-200 opacity-60"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {coQuizChoice !== null && (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  💡 <strong>解析：</strong>
                  {currentCo.explanationZh}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. CE 阅读长难句解剖器 */}
      {tab === "CE" && currentCe && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap gap-2">
              {allReading.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCeIndex(idx)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    idx === ceIndex
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  [{item.level}] {item.title}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setHlSubject((v) => !v)}
                className={`rounded-lg px-2.5 py-1 font-semibold border ${
                  hlSubject
                    ? "bg-blue-100 border-blue-300 text-blue-800"
                    : "bg-white border-slate-200 text-slate-500"
                }`}
              >
                主语 (蓝)
              </button>
              <button
                type="button"
                onClick={() => setHlVerb((v) => !v)}
                className={`rounded-lg px-2.5 py-1 font-semibold border ${
                  hlVerb
                    ? "bg-rose-100 border-rose-300 text-rose-800"
                    : "bg-white border-slate-200 text-slate-500"
                }`}
              >
                变位动词 (红)
              </button>
              <button
                type="button"
                onClick={() => setHlConnector((v) => !v)}
                className={`rounded-lg px-2.5 py-1 font-semibold border ${
                  hlConnector
                    ? "bg-amber-100 border-amber-300 text-amber-800"
                    : "bg-white border-slate-200 text-slate-500"
                }`}
              >
                逻辑连接词 (黄)
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {currentCe.title}
                </h2>
                <p className="text-xs text-slate-500">{currentCe.topicZh}</p>
              </div>
              <SpeakButton
                text={currentCe.paragraphs
                  .map((p) => p.map((t) => t.text).join(""))
                  .join(" ")}
                id={`ce-${currentCe.id}`}
                label="朗读全文"
              />
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-800">
              {currentCe.paragraphs.map((para, pIdx) => (
                <p key={pIdx}>
                  {para.map((tok, tIdx) => {
                    let cls = "";
                    if (tok.role === "subject" && hlSubject) {
                      cls = "bg-blue-100 text-blue-900 px-1 rounded font-semibold";
                    } else if (tok.role === "verb" && hlVerb) {
                      cls = "bg-rose-100 text-rose-900 px-1 rounded font-semibold underline decoration-rose-400";
                    } else if (tok.role === "connector" && hlConnector) {
                      cls = "bg-amber-100 text-amber-900 px-1 rounded font-bold";
                    }
                    return (
                      <span key={tIdx} className={cls}>
                        {tok.text}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>

            <div className="rounded-xl bg-slate-50 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-700">
                TCF 阅读高频同义替换拆解：
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {currentCe.synonymPairs.map((sp, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                  >
                    <span className="font-semibold text-slate-900">
                      {sp.original}
                    </span>
                    <span className="mx-1.5 text-blue-600">⇄</span>
                    <span className="font-semibold text-emerald-700">
                      {sp.tcfEquivalent}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {sp.meaningZh}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {currentCe.questions.map((q) => {
              const chosen = ceAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="border-t border-slate-100 pt-4 space-y-2.5"
                >
                  <div className="text-sm font-bold text-slate-900">
                    {q.question}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setCeAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          logActivity("CE 阅读长难句训练", 3);
                        }}
                        className={`rounded-xl border p-3 text-left text-xs font-medium transition ${
                          chosen === undefined
                            ? "border-slate-200 hover:border-blue-300"
                            : idx === q.correctIndex
                            ? "border-emerald-400 bg-emerald-50 text-emerald-900 font-bold"
                            : chosen === idx
                            ? "border-rose-400 bg-rose-50 text-rose-900"
                            : "border-slate-200 opacity-60"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    ))}
                  </div>
                  {chosen !== undefined && (
                    <p className="rounded-xl bg-emerald-50/70 p-3 text-xs text-emerald-900">
                      💡 {q.explanationZh}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. EE 写作 AI 考官实验室 */}
      {tab === "EE" && (
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {WRITING_PROMPTS.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => {
                  setEeIndex(idx);
                  setEeResult(null);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  idx === eeIndex
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {wp.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                <div className="text-xs font-bold text-blue-700">
                  官方题目要求（{currentEe.minWords}–{currentEe.maxWords} 词）
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {currentEe.promptFr}
                </p>
                <p className="text-xs text-slate-500">{currentEe.promptZh}</p>
              </div>

              {/* Traffic-light word counter */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  实时字数红绿灯：
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    wordCount === 0
                      ? "bg-slate-100 text-slate-600"
                      : isWordCountOk
                      ? "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300"
                      : "bg-rose-100 text-rose-700 ring-1 ring-rose-300"
                  }`}
                >
                  {wordCount} 词（要求 {currentEe.minWords}–{currentEe.maxWords} 词）
                  {wordCount > 0 &&
                    (isWordCountOk ? " · 🟢 字数达标" : " · 🔴 超出或不足")}
                </span>
              </div>

              <textarea
                ref={essayRef}
                rows={8}
                value={essay}
                onChange={(e) => setEssay(e.target.value)}
                placeholder="请在此用法语作答..."
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
              />

              <AccentToolbar
                onInsert={(ch) =>
                  insertAtCursor(essayRef.current, essay, ch, setEssay)
                }
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {state.settings.geminiApiKey
                    ? "✅ 已配置 Gemini API Key，将直连 AI 考官精批"
                    : "ℹ️ 未填 Gemini Key，将使用内置离线规则初评 + C1 范文对比"}
                </span>
                <button
                  type="button"
                  disabled={eeLoading || !essay.trim()}
                  onClick={handleEvaluateEssay}
                  className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 transition"
                >
                  {eeLoading ? "考官批改中..." : "提交 AI 考官评分"}
                </button>
              </div>

              {eeResult && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-base font-extrabold text-indigo-950">
                      得分：{eeResult.scoreOutOf20} / 20 · 预估{" "}
                      {eeResult.estimatedNclc}
                    </div>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                      {eeResult.source === "gemini" ? "Gemini AI 考官" : "离线规则引擎"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {eeResult.summaryZh}
                  </p>
                  {eeResult.corrections.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-800">
                        修改建议：
                      </div>
                      {eeResult.corrections.map((c, i) => (
                        <div
                          key={i}
                          className="rounded-lg bg-white border border-slate-200 p-2.5 text-xs"
                        >
                          <span className="line-through text-rose-600 mr-2">
                            {c.original}
                          </span>
                          <span className="font-semibold text-emerald-700">
                            → {c.corrected}
                          </span>
                          <div className="text-slate-500 mt-0.5">
                            {c.reasonZh}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="rounded-xl bg-white border border-emerald-200 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-emerald-800">
                        C1 / NCLC 9+ 高分参考范文
                      </span>
                      <SpeakButton
                        text={eeResult.c1Rewrite}
                        id="ee-c1-sample"
                      />
                    </div>
                    <p className="whitespace-pre-line text-xs text-slate-800 leading-relaxed">
                      {eeResult.c1Rewrite}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3 h-fit">
              <h3 className="text-sm font-bold text-slate-900">
                高分自检清单 & 范文点评
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {currentEe.checklistZh.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                <strong>范文亮点：</strong>
                {currentEe.sampleNotesZh}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. EO 口语三关全真模拟 */}
      {tab === "EO" && (
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {SPEAKING_PROMPTS.map((sp, idx) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setEoIndex(idx);
                  setTimerPhase("idle");
                  setEoHistory([]);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  idx === eoIndex
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {sp.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 p-4 text-white">
                <div>
                  <div className="text-xs text-slate-300">
                    {timerPhase === "prep"
                      ? "⏳ 准备阶段倒计时"
                      : timerPhase === "speak"
                      ? "🎙️ 正式作答倒计时"
                      : "全真模拟计时器"}
                  </div>
                  <div className="text-3xl font-mono font-extrabold">
                    {timerPhase === "idle"
                      ? formatTimer(
                          currentEo.prepSeconds > 0
                            ? currentEo.prepSeconds
                            : currentEo.speakSeconds
                        )
                      : formatTimer(secondsLeft)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={startEoTimer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Timer className="h-4 w-4" />
                    <span>开始计时模拟</span>
                  </button>
                  {timerPhase !== "idle" && (
                    <button
                      type="button"
                      onClick={() => setTimerPhase("idle")}
                      className="rounded-xl bg-slate-700 px-3 py-2 text-xs font-semibold text-white"
                    >
                      重置
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700">
                    考官提问 / 情景设定
                  </span>
                  <SpeakButton text={currentEo.promptFr} id={`eo-q-${currentEo.id}`} />
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {currentEo.promptFr}
                </p>
                <p className="text-xs text-slate-500">{currentEo.promptZh}</p>
              </div>

              {/* Conversation History */}
              {eoHistory.length > 0 && (
                <div className="space-y-2.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 p-3 bg-slate-50/50">
                  {eoHistory.map((msg, i) => (
                    <div
                      key={i}
                      className={`rounded-xl p-3 text-xs ${
                        msg.role === "user"
                          ? "bg-blue-600 text-white ml-8"
                          : "bg-white border border-slate-200 text-slate-800 mr-8"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold">
                          {msg.role === "user" ? "你的回答" : "TCF 考官"}
                        </span>
                        {msg.role === "examiner" && (
                          <SpeakButton text={msg.text} id={`eo-m-${i}`} />
                        )}
                      </div>
                      <p className="text-sm">{msg.text}</p>
                      {msg.feedbackZh && (
                        <p className="mt-1.5 pt-1.5 border-t border-slate-100 text-[11px] text-indigo-700">
                          {msg.feedbackZh}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={toggleSpeechRecognition}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      isRecording
                        ? "bg-rose-600 text-white animate-pulse"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="h-4 w-4" />
                        <span>停止法语语音识别</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        <span>点击法语语音转文字 (fr-FR)</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={eoSending || !eoInput.trim()}
                    onClick={handleSendEoTurn}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{eoSending ? "考官思考中..." : "发送给考官追问"}</span>
                  </button>
                </div>

                <textarea
                  ref={eoInputRef}
                  rows={3}
                  value={eoInput}
                  onChange={(e) => setEoInput(e.target.value)}
                  placeholder="语音识别结果会出现在这里，你也可以直接打字或修改..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
                />
                <AccentToolbar
                  onInsert={(ch) =>
                    insertAtCursor(eoInputRef.current, eoInput, ch, setEoInput)
                  }
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4 h-fit">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  高分万能句式库
                </h3>
                <div className="space-y-2">
                  {currentEo.keyExpressions.map((exp, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {exp.fr}
                        </span>
                        <SpeakButton text={exp.fr} id={`eo-exp-${i}`} />
                      </div>
                      <div className="text-slate-500 mt-0.5">{exp.zh}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  答题逻辑大纲
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600">
                  {currentEo.sampleOutlineZh.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
