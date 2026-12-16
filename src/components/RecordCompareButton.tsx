"use client";

import React, { useRef, useState } from "react";
import { Mic, Play, Square } from "lucide-react";

export function RecordCompareButton({ label = "录音对比" }: { label?: string }) {
  const [status, setStatus] = useState<"idle" | "recording" | "ready">("idle");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("当前浏览器不支持麦克风录音");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setStatus("ready");
        // Auto playback immediately so user can compare right away
        const player = new Audio(url);
        player.play().catch(() => {});
      };
      recorderRef.current = recorder;
      recorder.start();
      setStatus("recording");
    } catch {
      setErrorMsg("请允许麦克风权限后再录音");
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
  };

  const replaySelf = () => {
    if (!audioUrl) return;
    const player = new Audio(audioUrl);
    player.play().catch(() => {});
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      {status !== "recording" ? (
        <button
          type="button"
          onClick={startRecording}
          className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition active:scale-95"
        >
          <Mic className="h-3.5 w-3.5" />
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={stopRecording}
          className="inline-flex items-center gap-1 rounded-full border border-rose-500 bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white animate-pulse"
        >
          <Square className="h-3 w-3 fill-current" />
          <span>停止并回放</span>
        </button>
      )}

      {status === "ready" && audioUrl && (
        <button
          type="button"
          onClick={replaySelf}
          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
        >
          <Play className="h-3 w-3 fill-current" />
          <span>重播我的声音</span>
        </button>
      )}

      {errorMsg && (
        <span className="text-[10px] font-semibold text-rose-600">
          {errorMsg}
        </span>
      )}
    </div>
  );
}
