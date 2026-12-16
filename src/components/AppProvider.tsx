"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AppSettings,
  AppState,
  CustomDataPack,
  NclcScores,
  PronounKey,
  VerbTense,
} from "@/types";
import {
  DEFAULT_APP_STATE,
  loadAppState,
  recordDailyActivity,
  saveAppState,
} from "@/lib/storage";
import { rateVocabCard, ReviewRating } from "@/lib/srs";
import { ttsEngine, TTSSpeed } from "@/lib/tts";

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  activeTtsId: string | null;
  ttsErrorId: string | null;
  ttsErrorMessage: string | null;
  speak: (text: string, id?: string, rateOverride?: TTSSpeed) => void;
  stopTts: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateNclcScores: (patch: Partial<NclcScores>) => void;
  rateVocab: (wordId: string, rating: ReviewRating) => void;
  markGrammarCompleted: (stageId: string) => void;
  toggleIpaMastered: (ipaId: string) => void;
  completeGuidedDay: (day: number) => void;
  setCurrentDay: (day: number) => void;
  toggleRoadmapMilestone: (milestoneId: string) => void;
  cefrStageLabel: string;
  addVerbMistake: (
    verbId: string,
    tense: VerbTense,
    pronoun: PronounKey,
    expected: string
  ) => void;
  resolveVerbMistake: (
    verbId: string,
    tense: VerbTense,
    pronoun: PronounKey
  ) => void;
  logActivity: (taskLabel: string, minutes?: number) => void;
  replaceState: (next: AppState) => void;
  mergeCustomPack: (pack: CustomDataPack) => void;
  resetProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_APP_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTtsId, setActiveTtsId] = useState<string | null>(null);
  const [ttsErrorId, setTtsErrorId] = useState<string | null>(null);
  const [ttsErrorMessage, setTtsErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadAppState();
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveAppState(state);
    }
  }, [state, hydrated]);

  useEffect(() => {
    return ttsEngine.subscribe((s) => {
      setActiveTtsId(s.activeId);
      setTtsErrorId(s.errorId);
      setTtsErrorMessage(s.errorMessage);
    });
  }, []);

  const speak = useCallback(
    (text: string, id?: string, rateOverride?: TTSSpeed) => {
      ttsEngine.speak(text, {
        id: id ?? text,
        rate: rateOverride ?? state.settings.ttsRate,
      });
    },
    [state.settings.ttsRate]
  );

  const stopTts = useCallback(() => {
    ttsEngine.stop();
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateNclcScores = useCallback((patch: Partial<NclcScores>) => {
    setState((prev) => ({
      ...prev,
      nclcScores: { ...prev.nclcScores, ...patch },
    }));
  }, []);

  const rateVocab = useCallback((wordId: string, rating: ReviewRating) => {
    setState((prev) => {
      const updatedProgress = rateVocabCard(
        prev.vocabProgress[wordId],
        wordId,
        rating
      );
      const withActivity = recordDailyActivity(prev, "词汇间隔复习", 2);
      return {
        ...withActivity,
        vocabProgress: {
          ...prev.vocabProgress,
          [wordId]: updatedProgress,
        },
      };
    });
  }, []);

  const markGrammarCompleted = useCallback((stageId: string) => {
    setState((prev) => {
      const nextCompleted = prev.grammarCompleted.includes(stageId)
        ? prev.grammarCompleted
        : [...prev.grammarCompleted, stageId];
      const withActivity = recordDailyActivity(prev, "语法关卡练习", 5);
      return {
        ...withActivity,
        grammarCompleted: nextCompleted,
      };
    });
  }, []);

  const toggleIpaMastered = useCallback((ipaId: string) => {
    setState((prev) => {
      const exists = prev.masteredIpa.includes(ipaId);
      const next = exists
        ? prev.masteredIpa.filter((id) => id !== ipaId)
        : [...prev.masteredIpa, ipaId];
      const withActivity = exists
        ? prev
        : recordDailyActivity(prev, "36 音标精练", 3);
      return {
        ...withActivity,
        masteredIpa: next,
      };
    });
  }, []);

  const completeGuidedDay = useCallback((day: number) => {
    setState((prev) => {
      const nextDays = prev.completedDays.includes(day)
        ? prev.completedDays
        : [...prev.completedDays, day];
      const withActivity = recordDailyActivity(prev, `每日带学 Day ${day}`, 25);
      return {
        ...withActivity,
        completedDays: nextDays,
        currentDay: Math.max(prev.currentDay, day + 1),
      };
    });
  }, []);

  const setCurrentDay = useCallback((day: number) => {
    setState((prev) => ({
      ...prev,
      currentDay: day,
    }));
  }, []);

  const toggleRoadmapMilestone = useCallback((milestoneId: string) => {
    setState((prev) => {
      const exists = prev.roadmapMilestones.includes(milestoneId);
      const next = exists
        ? prev.roadmapMilestones.filter((m) => m !== milestoneId)
        : [...prev.roadmapMilestones, milestoneId];
      return {
        ...prev,
        roadmapMilestones: next,
      };
    });
  }, []);

  const minNclc = Math.min(
    state.nclcScores.CO,
    state.nclcScores.CE,
    state.nclcScores.EE,
    state.nclcScores.EO
  );
  const cefrStageLabel =
    minNclc >= 9
      ? "C1 高级冲刺 / NCLC 9"
      : minNclc >= 7
      ? "B2 中高级 / NCLC 7–8"
      : state.completedDays.length >= 22
      ? "B1 中级独立"
      : state.completedDays.length >= 16
      ? "A2 初级交流"
      : state.completedDays.length >= 14 || state.masteredIpa.length >= 36
      ? "A1 入门生存"
      : "A0 零基础语音期";

  const addVerbMistake = useCallback(
    (
      verbId: string,
      tense: VerbTense,
      pronoun: PronounKey,
      expected: string
    ) => {
      setState((prev) => {
        const exists = prev.verbMistakes.some(
          (m) =>
            m.verbId === verbId && m.tense === tense && m.pronoun === pronoun
        );
        if (exists) return prev;
        return {
          ...prev,
          verbMistakes: [
            ...prev.verbMistakes,
            { verbId, tense, pronoun, expected },
          ],
        };
      });
    },
    []
  );

  const resolveVerbMistake = useCallback(
    (verbId: string, tense: VerbTense, pronoun: PronounKey) => {
      setState((prev) => {
        const withActivity = recordDailyActivity(prev, "动词变位训练", 2);
        return {
          ...withActivity,
          verbMistakes: prev.verbMistakes.filter(
            (m) =>
              !(
                m.verbId === verbId &&
                m.tense === tense &&
                m.pronoun === pronoun
              )
          ),
        };
      });
    },
    []
  );

  const logActivity = useCallback((taskLabel: string, minutes = 5) => {
    setState((prev) => recordDailyActivity(prev, taskLabel, minutes));
  }, []);

  const replaceState = useCallback((next: AppState) => {
    setState(next);
  }, []);

  const mergeCustomPack = useCallback((pack: CustomDataPack) => {
    setState((prev) => {
      const existingVocabIds = new Set(
        (prev.customData.vocab ?? []).map((v) => v.id)
      );
      const newVocab = (pack.vocab ?? []).filter(
        (v) => !existingVocabIds.has(v.id)
      );

      const existingListenIds = new Set(
        (prev.customData.listening ?? []).map((l) => l.id)
      );
      const newListen = (pack.listening ?? []).filter(
        (l) => !existingListenIds.has(l.id)
      );

      const existingReadIds = new Set(
        (prev.customData.reading ?? []).map((r) => r.id)
      );
      const newRead = (pack.reading ?? []).filter(
        (r) => !existingReadIds.has(r.id)
      );

      return {
        ...prev,
        customData: {
          vocab: [...(prev.customData.vocab ?? []), ...newVocab],
          listening: [...(prev.customData.listening ?? []), ...newListen],
          reading: [...(prev.customData.reading ?? []), ...newRead],
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_APP_STATE);
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        hydrated,
        activeTtsId,
        ttsErrorId,
        ttsErrorMessage,
        speak,
        stopTts,
        updateSettings,
        updateNclcScores,
        rateVocab,
        markGrammarCompleted,
        toggleIpaMastered,
        completeGuidedDay,
        setCurrentDay,
        toggleRoadmapMilestone,
        cefrStageLabel,
        addVerbMistake,
        resolveVerbMistake,
        logActivity,
        replaceState,
        mergeCustomPack,
        resetProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
