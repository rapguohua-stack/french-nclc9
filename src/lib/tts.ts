"use client";

export type TTSSpeed = 0.75 | 1.0 | 1.2;

type Listener = (activeId: string | null) => void;

class FrenchTTSEngine {
  private activeId: string | null = null;
  private listeners = new Set<Listener>();
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.activeId);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(id: string | null) {
    this.activeId = id;
    this.listeners.forEach((fn) => fn(id));
  }

  private pickFrenchVoice(): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Prioritize fr-FR, then fr-CA, then any fr* voice
    return (
      voices.find((v) => v.lang.toLowerCase() === "fr-fr" && v.localService) ||
      voices.find((v) => v.lang.toLowerCase() === "fr-fr") ||
      voices.find((v) => v.lang.toLowerCase() === "fr-ca") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("fr")) ||
      null
    );
  }

  stop() {
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    this.notify(null);
  }

  speak(
    text: string,
    options?: {
      id?: string;
      rate?: TTSSpeed;
      onEnd?: () => void;
    }
  ) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const cleanText = text.trim();
    if (!cleanText) return;

    const itemId = options?.id ?? cleanText;
    const rate = options?.rate ?? 1.0;

    // Mandatory queue reset to prevent browser speechSynthesis deadlock
    window.speechSynthesis.cancel();
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "fr-FR";
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = this.pickFrenchVoice();
    if (voice) {
      utterance.voice = voice;
    }

    this.notify(itemId);

    const finish = () => {
      if (this.fallbackTimer) {
        clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
      if (this.activeId === itemId) {
        this.notify(null);
      }
      options?.onEnd?.();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    // Safety timeout in case Chromium speechSynthesis drops onend event
    const estimatedMs = Math.max(2500, Math.ceil((cleanText.length / 8 / rate) * 1000) + 2000);
    this.fallbackTimer = setTimeout(finish, estimatedMs);

    window.speechSynthesis.speak(utterance);
  }

  getActiveId() {
    return this.activeId;
  }
}

export const ttsEngine = new FrenchTTSEngine();
