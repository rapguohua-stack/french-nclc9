"use client";

import { AppState, CustomDataPack, DailyCheckin } from "@/types";
import { todayISO } from "./srs";

const STORAGE_KEY = "french_nclc9_app_state_v1";

export const DEFAULT_APP_STATE: AppState = {
  version: 1,
  settings: {
    geminiApiKey: "",
    supabaseUrl: "",
    supabaseAnonKey: "",
    syncId: "nclc9-default-user",
    ttsRate: 1.0,
    dailyGoalMinutes: 30,
  },
  nclcScores: {
    CO: 5,
    CE: 6,
    EE: 4,
    EO: 4,
  },
  vocabProgress: {},
  grammarCompleted: [],
  masteredIpa: [],
  completedDays: [],
  currentDay: 1,
  roadmapMilestones: [],
  verbMistakes: [],
  checkins: {},
  customData: {
    vocab: [],
    listening: [],
    reading: [],
  },
  lastUpdated: new Date().toISOString(),
};

export function loadAppState(): AppState {
  if (typeof window === "undefined") return DEFAULT_APP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_APP_STATE.settings,
        ...(parsed.settings ?? {}),
      },
      nclcScores: {
        ...DEFAULT_APP_STATE.nclcScores,
        ...(parsed.nclcScores ?? {}),
      },
      vocabProgress: parsed.vocabProgress ?? {},
      grammarCompleted: parsed.grammarCompleted ?? [],
      masteredIpa: parsed.masteredIpa ?? [],
      completedDays: parsed.completedDays ?? [],
      currentDay: parsed.currentDay ?? 1,
      roadmapMilestones: parsed.roadmapMilestones ?? [],
      verbMistakes: parsed.verbMistakes ?? [],
      checkins: parsed.checkins ?? {},
      customData: {
        vocab: parsed.customData?.vocab ?? [],
        listening: parsed.customData?.listening ?? [],
        reading: parsed.customData?.reading ?? [],
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: AppState = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function recordDailyActivity(
  state: AppState,
  taskLabel: string,
  addMinutes = 5
): AppState {
  const today = todayISO();
  const existing: DailyCheckin = state.checkins[today] ?? {
    date: today,
    minutes: 0,
    tasksCompleted: [],
  };
  const tasks = existing.tasksCompleted.includes(taskLabel)
    ? existing.tasksCompleted
    : [...existing.tasksCompleted, taskLabel];

  return {
    ...state,
    checkins: {
      ...state.checkins,
      [today]: {
        date: today,
        minutes: existing.minutes + addMinutes,
        tasksCompleted: tasks,
      },
    },
  };
}

export function exportStateAsJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(jsonText: string): AppState {
  const parsed = JSON.parse(jsonText) as Partial<AppState>;
  if (!parsed || typeof parsed !== "object" || !parsed.nclcScores) {
    throw new Error("无效的学习存档格式：缺少核心字段 nclcScores");
  }
  return {
    ...DEFAULT_APP_STATE,
    ...parsed,
    settings: {
      ...DEFAULT_APP_STATE.settings,
      ...(parsed.settings ?? {}),
    },
    nclcScores: {
      ...DEFAULT_APP_STATE.nclcScores,
      ...(parsed.nclcScores ?? {}),
    },
    customData: {
      vocab: parsed.customData?.vocab ?? [],
      listening: parsed.customData?.listening ?? [],
      reading: parsed.customData?.reading ?? [],
    },
  };
}

export function parseCustomDataPack(jsonText: string): CustomDataPack {
  const parsed = JSON.parse(jsonText) as CustomDataPack;
  if (!parsed || typeof parsed !== "object") {
    throw new Error("无效的扩展题库 JSON");
  }
  const hasAny =
    (Array.isArray(parsed.vocab) && parsed.vocab.length > 0) ||
    (Array.isArray(parsed.listening) && parsed.listening.length > 0) ||
    (Array.isArray(parsed.reading) && parsed.reading.length > 0);
  if (!hasAny) {
    throw new Error("JSON 中未检测到有效的 vocab / listening / reading 数组数据");
  }
  return {
    vocab: Array.isArray(parsed.vocab) ? parsed.vocab : [],
    listening: Array.isArray(parsed.listening) ? parsed.listening : [],
    reading: Array.isArray(parsed.reading) ? parsed.reading : [],
  };
}

export function getCustomPackTemplate(): string {
  const template: CustomDataPack = {
    vocab: [
      {
        id: "custom-v1",
        word: "persévérance",
        article: "la",
        gender: "f",
        level: "B2",
        ipa: "/pɛʁ.se.ve.ʁɑ̃s/",
        meaningZh: "毅力，坚持不懈",
        meaningEn: "perseverance",
        cognate: "perseverance (EN)",
        genderRule: "-ance 结尾的名词绝大多数为阴性",
        sceneType: "abstract",
        exampleFr: "La persévérance est la clé pour atteindre le niveau NCLC 9.",
        exampleZh: "坚持不懈是达到 NCLC 9 级的关键。",
        synonyms: ["ténacité", "constance"],
        category: "B2 议论文高频",
      },
    ],
    listening: [],
    reading: [],
  };
  return JSON.stringify(template, null, 2);
}

/**
 * Optional Supabase REST sync (requires table `french_nclc9_progress` with columns: id text primary key, payload jsonb, updated_at timestamptz)
 */
export async function pushToSupabase(state: AppState): Promise<{ ok: boolean; message: string }> {
  const { supabaseUrl, supabaseAnonKey, syncId } = state.settings;
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: false, message: "请先填写 Supabase URL 和 Anon Key" };
  }
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/rest/v1/french_nclc9_progress`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      id: syncId || "nclc9-default-user",
      payload: state,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, message: `云端上传失败 (${res.status}): ${errText}` };
  }
  return { ok: true, message: "已成功同步到 Supabase 云端！" };
}

export async function pullFromSupabase(
  supabaseUrl: string,
  supabaseAnonKey: string,
  syncId: string
): Promise<{ ok: boolean; state?: AppState; message: string }> {
  if (!supabaseUrl || !supabaseAnonKey) {
    return { ok: false, message: "请先填写 Supabase URL 和 Anon Key" };
  }
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const id = encodeURIComponent(syncId || "nclc9-default-user");
  const res = await fetch(
    `${baseUrl}/rest/v1/french_nclc9_progress?id=eq.${id}&select=payload`,
    {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    }
  );
  if (!res.ok) {
    return { ok: false, message: `云端拉取失败 (${res.status})` };
  }
  const rows = (await res.json()) as { payload: AppState }[];
  if (!rows.length || !rows[0].payload) {
    return { ok: false, message: "云端暂无该同步 ID 的存档记录" };
  }
  return { ok: true, state: rows[0].payload, message: "已从 Supabase 恢复学习进度！" };
}
