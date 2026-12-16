"use client";

import React from "react";
import { Gender, PhoneticItem, VocabItem } from "@/types";

export function MouthShapeSvg({
  shape,
}: {
  shape: PhoneticItem["mouthShape"];
}) {
  const labelMap: Record<PhoneticItem["mouthShape"], string> = {
    "rounded-front": "撮圆双唇 · 舌前位",
    "spread-front": "扁平微笑 · 舌尖抵下齿",
    "open-back": "开口打开 · 舌根后位",
    "nasal-drop": "软腭下垂 · 鼻腔共鸣",
    "uvular-trill": "小舌后擦 · 舌尖平放",
    "palatal-nasal": "舌面贴硬腭 · 鼻腔出气",
    bilabial: "双唇闭合/唇齿接触",
    alveolar: "舌尖抵上齿龈",
    neutral: "自然放松 · 轻声中央",
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 120 84"
        className="h-20 w-28 rounded-lg border border-slate-100 bg-slate-50"
        aria-label={labelMap[shape]}
      >
        {/* Outer head / oral cavity silhouette */}
        <path
          d="M 22 20 Q 65 8 98 28 L 98 62 Q 65 76 22 64 Z"
          fill="#fff1f2"
          stroke="#fda4af"
          strokeWidth="2"
        />
        {/* Palate */}
        <path
          d="M 28 28 Q 62 18 86 30"
          fill="none"
          stroke="#e11d48"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Nasal passage */}
        <path
          d="M 32 16 Q 62 10 86 22"
          fill="none"
          stroke={shape === "nasal-drop" || shape === "palatal-nasal" ? "#2563eb" : "#cbd5e1"}
          strokeWidth={shape === "nasal-drop" || shape === "palatal-nasal" ? "3" : "1.5"}
          strokeDasharray={shape === "nasal-drop" || shape === "palatal-nasal" ? "4 2" : "none"}
        />

        {/* Tongue position */}
        {shape === "spread-front" && (
          <path
            d="M 30 50 Q 48 34 80 54"
            fill="#fb7185"
            opacity="0.75"
            stroke="#be123c"
            strokeWidth="1.5"
          />
        )}
        {shape === "rounded-front" && (
          <>
            <path
              d="M 32 50 Q 48 36 80 54"
              fill="#fb7185"
              opacity="0.75"
              stroke="#be123c"
              strokeWidth="1.5"
            />
            <ellipse cx="20" cy="44" rx="5" ry="9" fill="none" stroke="#2563eb" strokeWidth="2.5" />
          </>
        )}
        {shape === "open-back" && (
          <path
            d="M 32 58 Q 64 56 84 44"
            fill="#fb7185"
            opacity="0.75"
            stroke="#be123c"
            strokeWidth="1.5"
          />
        )}
        {shape === "nasal-drop" && (
          <>
            <path
              d="M 32 56 Q 60 52 82 48"
              fill="#fb7185"
              opacity="0.75"
              stroke="#be123c"
              strokeWidth="1.5"
            />
            <path
              d="M 86 22 Q 74 34 86 40"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeDasharray="3 2"
            />
          </>
        )}
        {shape === "uvular-trill" && (
          <>
            <path
              d="M 30 56 Q 55 56 84 36"
              fill="#fb7185"
              opacity="0.75"
              stroke="#be123c"
              strokeWidth="1.5"
            />
            <circle cx="84" cy="31" r="4" fill="#2563eb" opacity="0.8" />
          </>
        )}
        {shape === "palatal-nasal" && (
          <path
            d="M 32 52 Q 58 26 84 52"
            fill="#fb7185"
            opacity="0.75"
            stroke="#be123c"
            strokeWidth="1.5"
          />
        )}
        {shape === "bilabial" && (
          <>
            <path d="M 34 54 Q 60 48 82 54" fill="#fb7185" opacity="0.7" />
            <line x1="20" y1="36" x2="20" y2="52" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {shape === "alveolar" && (
          <path
            d="M 28 31 Q 45 48 82 54"
            fill="#fb7185"
            opacity="0.75"
            stroke="#be123c"
            strokeWidth="1.5"
          />
        )}
        {shape === "neutral" && (
          <path
            d="M 32 52 Q 58 46 82 52"
            fill="#fb7185"
            opacity="0.65"
            stroke="#be123c"
            strokeWidth="1.5"
          />
        )}
      </svg>
      <span className="mt-1 text-[10px] font-medium text-slate-500">
        {labelMap[shape]}
      </span>
    </div>
  );
}

export function VocabSceneSvg({
  sceneType,
  gender,
}: {
  sceneType: VocabItem["sceneType"];
  gender: Gender;
}) {
  const palette =
    gender === "m"
      ? { bg: "#eff6ff", primary: "#1d4ed8", secondary: "#60a5fa", accent: "#bfdbfe" }
      : gender === "f"
      ? { bg: "#fff1f2", primary: "#e11d48", secondary: "#fb7185", accent: "#fecdd3" }
      : { bg: "#f8fafc", primary: "#334155", secondary: "#64748b", accent: "#cbd5e1" };

  return (
    <svg
      viewBox="0 0 120 90"
      className="h-20 w-28 shrink-0 rounded-xl border border-slate-200/80"
      style={{ backgroundColor: palette.bg }}
      aria-hidden="true"
    >
      {/* Background decorative circle */}
      <circle cx="92" cy="24" r="18" fill={palette.accent} opacity="0.65" />
      <circle cx="26" cy="72" r="14" fill={palette.accent} opacity="0.45" />

      {sceneType === "home" && (
        <g>
          <polygon points="60,18 26,46 94,46" fill={palette.primary} />
          <rect x="34" y="46" width="52" height="30" rx="2" fill="#ffffff" stroke={palette.primary} strokeWidth="2.5" />
          <rect x="53" y="56" width="14" height="20" rx="1" fill={palette.secondary} />
        </g>
      )}
      {sceneType === "work" && (
        <g>
          <rect x="26" y="34" width="68" height="40" rx="5" fill="#ffffff" stroke={palette.primary} strokeWidth="2.5" />
          <path d="M 46 34 L 46 24 L 74 24 L 74 34" fill="none" stroke={palette.primary} strokeWidth="2.5" />
          <line x1="26" y1="50" x2="94" y2="50" stroke={palette.secondary} strokeWidth="2" />
          <rect x="55" y="46" width="10" height="8" rx="1" fill={palette.primary} />
        </g>
      )}
      {sceneType === "city" && (
        <g>
          <rect x="22" y="34" width="20" height="42" fill={palette.secondary} />
          <rect x="46" y="20" width="26" height="56" fill={palette.primary} />
          <rect x="76" y="40" width="22" height="36" fill={palette.secondary} />
          <rect x="52" y="28" width="5" height="6" fill="#ffffff" />
          <rect x="61" y="28" width="5" height="6" fill="#ffffff" />
          <rect x="52" y="40" width="5" height="6" fill="#ffffff" />
          <rect x="61" y="40" width="5" height="6" fill="#ffffff" />
        </g>
      )}
      {sceneType === "food" && (
        <g>
          <ellipse cx="60" cy="60" rx="34" ry="12" fill="#ffffff" stroke={palette.primary} strokeWidth="2.5" />
          <path d="M 36 56 Q 60 28 84 56 Z" fill={palette.secondary} stroke={palette.primary} strokeWidth="2" />
          <line x1="48" y1="42" x2="54" y2="48" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <line x1="62" y1="40" x2="68" y2="46" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {sceneType === "travel" && (
        <g>
          <path d="M 22 52 L 54 44 L 68 22 L 76 22 L 68 44 L 94 40 L 98 46 L 68 54 L 72 68 L 64 68 L 56 54 L 26 58 Z" fill={palette.primary} />
        </g>
      )}
      {sceneType === "law" && (
        <g>
          <line x1="60" y1="20" x2="60" y2="70" stroke={palette.primary} strokeWidth="3" />
          <line x1="32" y1="30" x2="88" y2="30" stroke={palette.primary} strokeWidth="3" />
          <path d="M 24 52 Q 34 62 44 52 Z" fill={palette.secondary} />
          <path d="M 76 52 Q 86 62 96 52 Z" fill={palette.secondary} />
          <line x1="34" y1="30" x2="26" y2="52" stroke={palette.primary} strokeWidth="1.5" />
          <line x1="34" y1="30" x2="42" y2="52" stroke={palette.primary} strokeWidth="1.5" />
          <line x1="86" y1="30" x2="78" y2="52" stroke={palette.primary} strokeWidth="1.5" />
          <line x1="86" y1="30" x2="94" y2="52" stroke={palette.primary} strokeWidth="1.5" />
        </g>
      )}
      {sceneType === "society" && (
        <g>
          <circle cx="44" cy="36" r="8" fill={palette.primary} />
          <circle cx="76" cy="36" r="8" fill={palette.secondary} />
          <circle cx="60" cy="30" r="9" fill={palette.primary} />
          <path d="M 32 66 Q 44 48 56 66 Z" fill={palette.secondary} />
          <path d="M 64 66 Q 76 48 88 66 Z" fill={palette.secondary} />
          <path d="M 46 68 Q 60 44 74 68 Z" fill={palette.primary} />
        </g>
      )}
      {sceneType === "nature" && (
        <g>
          <path d="M 60 18 L 36 56 L 84 56 Z" fill={palette.primary} />
          <path d="M 60 32 L 30 66 L 90 66 Z" fill={palette.secondary} />
          <rect x="56" y="66" width="8" height="12" fill="#78350f" />
        </g>
      )}
      {sceneType === "health" && (
        <g>
          <rect x="34" y="22" width="52" height="46" rx="10" fill="#ffffff" stroke={palette.primary} strokeWidth="2.5" />
          <rect x="55" y="32" width="10" height="26" rx="2" fill={palette.primary} />
          <rect x="47" y="40" width="26" height="10" rx="2" fill={palette.primary} />
        </g>
      )}
      {sceneType === "abstract" && (
        <g>
          <polygon points="60,18 90,45 60,72 30,45" fill={palette.secondary} opacity="0.85" />
          <circle cx="60" cy="45" r="12" fill="#ffffff" stroke={palette.primary} strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
