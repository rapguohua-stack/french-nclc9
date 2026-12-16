"use client";

import React from "react";
import { Volume2, Square } from "lucide-react";
import { useApp } from "./AppProvider";
import { TTSSpeed } from "@/lib/tts";

interface SpeakButtonProps {
  text: string;
  id?: string;
  label?: string;
  rateOverride?: TTSSpeed;
  size?: "sm" | "md";
  className?: string;
}

export function SpeakButton({
  text,
  id,
  label,
  rateOverride,
  size = "sm",
  className = "",
}: SpeakButtonProps) {
  const { speak, stopTts, activeTtsId } = useApp();
  const targetId = id ?? text;
  const isPlaying = activeTtsId === targetId;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopTts();
    } else {
      speak(text, targetId, rateOverride);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isPlaying ? "停止播放" : `朗读 ${text}`}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium transition-all active:scale-95 ${
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm"
      } ${
        isPlaying
          ? "border-blue-500 bg-blue-600 text-white shadow-sm ring-2 ring-blue-300 animate-pulse"
          : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
      } ${className}`}
    >
      {isPlaying ? (
        <Square className="h-3.5 w-3.5 fill-current" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      )}
      {label ? <span>{label}</span> : <span>{isPlaying ? "播放中" : "发音"}</span>}
    </button>
  );
}
