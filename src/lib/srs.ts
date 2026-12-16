import { VocabProgress } from "@/types";

export type ReviewRating = "forgot" | "fuzzy" | "instant";

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const ry = dt.getFullYear();
  const rm = String(dt.getMonth() + 1).padStart(2, "0");
  const rd = String(dt.getDate()).padStart(2, "0");
  return `${ry}-${rm}-${rd}`;
}

export function createInitialProgress(wordId: string): VocabProgress {
  return {
    wordId,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    nextReview: todayISO(),
    status: "new",
  };
}

/**
 * SM-2 / FSRS-inspired spaced repetition calculation.
 * - forgot: resets repetitions, interval = 0 (re-queue today), increments lapses
 * - fuzzy: short interval growth, slight ease penalty
 * - instant: full SM-2 interval growth, ease boost
 */
export function rateVocabCard(
  current: VocabProgress | undefined,
  wordId: string,
  rating: ReviewRating
): VocabProgress {
  const prev = current ?? createInitialProgress(wordId);
  const today = todayISO();

  if (rating === "forgot") {
    return {
      ...prev,
      easeFactor: Math.max(1.3, Number((prev.easeFactor - 0.2).toFixed(2))),
      interval: 0,
      repetitions: 0,
      lapses: prev.lapses + 1,
      nextReview: today,
      lastReview: today,
      status: "learning",
    };
  }

  if (rating === "fuzzy") {
    const nextInterval =
      prev.repetitions === 0 ? 1 : Math.max(2, Math.round(prev.interval * 1.35));
    return {
      ...prev,
      easeFactor: Math.max(1.3, Number((prev.easeFactor - 0.08).toFixed(2))),
      interval: nextInterval,
      repetitions: prev.repetitions + 1,
      nextReview: addDaysISO(today, nextInterval),
      lastReview: today,
      status: nextInterval >= 14 ? "mastered" : "learning",
    };
  }

  // instant
  let nextInterval = 1;
  if (prev.repetitions === 0) {
    nextInterval = 2;
  } else if (prev.repetitions === 1) {
    nextInterval = 6;
  } else {
    nextInterval = Math.round(prev.interval * prev.easeFactor);
  }

  const nextEase = Math.min(3.0, Number((prev.easeFactor + 0.1).toFixed(2)));
  return {
    ...prev,
    easeFactor: nextEase,
    interval: nextInterval,
    repetitions: prev.repetitions + 1,
    nextReview: addDaysISO(today, nextInterval),
    lastReview: today,
    status: nextInterval >= 14 ? "mastered" : "learning",
  };
}

export function isCardDue(progress: VocabProgress | undefined): boolean {
  if (!progress) return true;
  return progress.nextReview <= todayISO();
}
