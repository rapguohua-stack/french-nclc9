export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export type Gender = "m" | "f" | "none";
export type TCFSkill = "CO" | "CE" | "EE" | "EO";

export interface PhoneticItem {
  id: string;
  symbol: string;
  graphemes: string[];
  category: "alphabet" | "vowel" | "nasal" | "combination" | "consonant";
  nameZh: string;
  mnemonicZh: string;
  mouthShape:
    | "rounded-front"
    | "spread-front"
    | "open-back"
    | "nasal-drop"
    | "uvular-trill"
    | "palatal-nasal"
    | "bilabial"
    | "alveolar"
    | "neutral";
  syllableDrill: string;
  exampleWord: string;
  exampleIpa: string;
  exampleZh: string;
  contrastTip?: string;
}

export interface MinimalPair {
  id: string;
  title: string;
  ipaA: string;
  wordA: string;
  meaningA: string;
  ipaB: string;
  wordB: string;
  meaningB: string;
  tipZh: string;
}

export interface LiaisonExample {
  id: string;
  type: "liaison" | "elision";
  written: string;
  linkedDisplay: string;
  ipa: string;
  meaningZh: string;
  ruleZh: string;
}

export interface VocabItem {
  id: string;
  word: string;
  article?: string;
  gender: Gender;
  level: CEFRLevel;
  ipa: string;
  meaningZh: string;
  meaningEn: string;
  cognate?: string;
  genderRule?: string;
  sceneType:
    | "home"
    | "work"
    | "city"
    | "food"
    | "travel"
    | "law"
    | "society"
    | "nature"
    | "health"
    | "abstract";
  exampleFr: string;
  exampleZh: string;
  synonyms?: string[];
  category: string;
}

export interface VocabProgress {
  wordId: string;
  easeFactor: number;
  interval: number; // days
  repetitions: number;
  lapses: number;
  nextReview: string; // ISO date YYYY-MM-DD
  lastReview?: string;
  status: "new" | "learning" | "mastered";
}

export interface GrammarExercise {
  id: string;
  question: string;
  hintZh: string;
  answer: string;
  acceptableAnswers?: string[];
  explanationZh: string;
}

export interface GrammarStage {
  id: string;
  stageNumber: number;
  level: CEFRLevel;
  titleZh: string;
  titleFr: string;
  summaryZh: string;
  formulaTitle: string;
  formulaBlocks: { label: string; example: string; color: "blue" | "rose" | "emerald" | "amber" | "slate" }[];
  keyPoints: { rule: string; exampleFr: string; exampleZh: string }[];
  exercises: GrammarExercise[];
}

export type VerbTense =
  | "présent"
  | "passé composé"
  | "imparfait"
  | "futur simple"
  | "conditionnel présent"
  | "subjonctif présent";

export type PronounKey = "je" | "tu" | "il/elle" | "nous" | "vous" | "ils/elles";

export interface VerbItem {
  id: string;
  infinitive: string;
  group: 1 | 2 | 3;
  meaningZh: string;
  auxiliary: "avoir" | "être";
  isIrregular: boolean;
  tenses: Record<VerbTense, Record<PronounKey, string>>;
}

export interface ListeningItem {
  id: string;
  level: CEFRLevel;
  title: string;
  contextZh: string;
  sentences: {
    id: string;
    fr: string;
    zh: string;
    keyVocab?: string;
  }[];
  question: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
}

export interface ReadingToken {
  text: string;
  role?: "subject" | "verb" | "connector";
}

export interface ReadingItem {
  id: string;
  level: CEFRLevel;
  title: string;
  topicZh: string;
  paragraphs: ReadingToken[][];
  synonymPairs: { original: string; tcfEquivalent: string; meaningZh: string }[];
  questions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanationZh: string;
  }[];
}

export interface WritingPrompt {
  id: string;
  tache: 1 | 2 | 3;
  title: string;
  minWords: number;
  maxWords: number;
  promptFr: string;
  promptZh: string;
  checklistZh: string[];
  sampleC1: string;
  sampleNotesZh: string;
}

export interface SpeakingPrompt {
  id: string;
  tache: 1 | 2 | 3;
  title: string;
  prepSeconds: number;
  speakSeconds: number;
  promptFr: string;
  promptZh: string;
  roleplayPersona?: string;
  keyExpressions: { fr: string; zh: string }[];
  sampleOutlineZh: string[];
}

export interface NclcScores {
  CO: number; // NCLC 4 - 12
  CE: number;
  EE: number;
  EO: number;
}

export interface AppSettings {
  geminiApiKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  syncId: string;
  ttsRate: 0.75 | 1.0 | 1.2;
  dailyGoalMinutes: number;
}

export interface DailyCheckin {
  date: string; // YYYY-MM-DD
  minutes: number;
  tasksCompleted: string[];
}

export interface CustomDataPack {
  vocab?: VocabItem[];
  listening?: ListeningItem[];
  reading?: ReadingItem[];
}

export interface AppState {
  version: number;
  settings: AppSettings;
  nclcScores: NclcScores;
  vocabProgress: Record<string, VocabProgress>;
  grammarCompleted: string[];
  masteredIpa: string[];
  completedDays: number[];
  currentDay: number;
  roadmapMilestones: string[];
  verbMistakes: { verbId: string; tense: VerbTense; pronoun: PronounKey; expected: string }[];
  checkins: Record<string, DailyCheckin>;
  customData: CustomDataPack;
  lastUpdated: string;
}
