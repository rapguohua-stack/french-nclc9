"use client";

import { AUDIO_MANIFEST } from "@/data/audio_manifest";
import { PURE_IPA_MANIFEST } from "@/data/pure_ipa_manifest";

export type TTSSpeed = 0.75 | 1.0 | 1.2;

export interface TTSState {
  activeId: string | null;
  errorId: string | null;
  errorMessage: string | null;
}

type Listener = (state: TTSState) => void;

function fallbackFilename(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return `${slug || "audio"}.mp3`;
}

class LocalAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private state: TTSState = {
    activeId: null,
    errorId: null,
    errorMessage: null,
  };
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(next: TTSState) {
    this.state = next;
    this.listeners.forEach((fn) => fn(next));
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    this.notify({
      activeId: null,
      errorId: null,
      errorMessage: null,
    });
  }

  speak(
    text: string,
    options?: {
      id?: string;
      rate?: TTSSpeed;
      onEnd?: () => void;
    }
  ) {
    if (typeof window === "undefined") return;

    const cleanText = text.trim();
    if (!cleanText) return;

    const itemId = options?.id ?? cleanText;
    const rate = options?.rate ?? 1.0;

    // Stop any currently playing HTML5 audio
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }

    const mappedUrl = cleanText.startsWith("pure:")
      ? PURE_IPA_MANIFEST[cleanText.slice(5)]
      : AUDIO_MANIFEST[cleanText];
    if (!mappedUrl) {
      const missingName = fallbackFilename(cleanText);
      this.notify({
        activeId: null,
        errorId: itemId,
        errorMessage: `音频缺失：${missingName}`,
      });
      return;
    }

    const filename = mappedUrl.split("/").pop() || mappedUrl;
    const audio = new Audio(mappedUrl);
    audio.playbackRate = rate;
    this.audio = audio;

    this.notify({
      activeId: itemId,
      errorId: null,
      errorMessage: null,
    });

    audio.onended = () => {
      if (this.audio === audio) {
        this.audio = null;
      }
      if (this.state.activeId === itemId) {
        this.notify({
          activeId: null,
          errorId: null,
          errorMessage: null,
        });
      }
      options?.onEnd?.();
    };

    audio.onerror = () => {
      if (this.audio === audio) {
        this.audio = null;
      }
      this.notify({
        activeId: null,
        errorId: itemId,
        errorMessage: `音频缺失：${filename}`,
      });
    };

    audio.play().catch(() => {
      if (this.audio === audio) {
        this.audio = null;
      }
      this.notify({
        activeId: null,
        errorId: itemId,
        errorMessage: `音频缺失：${filename}`,
      });
    });
  }

  getActiveId() {
    return this.state.activeId;
  }
}

export const ttsEngine = new LocalAudioEngine();
