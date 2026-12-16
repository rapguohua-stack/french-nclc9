"use client";

import { SpeakingPrompt, WritingPrompt } from "@/types";

export interface WritingEvaluation {
  source: "gemini" | "offline";
  scoreOutOf20: number;
  estimatedNclc: string;
  wordCount: number;
  summaryZh: string;
  corrections: { original: string; corrected: string; reasonZh: string }[];
  c1Rewrite: string;
}

export function countFrenchWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  // Treat apostrophe-joined words like l'homme or c'est carefully or standard whitespace/apostrophe split
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export async function evaluateWriting(
  prompt: WritingPrompt,
  essay: string,
  apiKey: string
): Promise<WritingEvaluation> {
  const wordCount = countFrenchWords(essay);

  if (apiKey.trim()) {
    try {
      const systemInstruction = `Tu es un examinateur officiel du TCF Canada (Expression Écrite). Évalue la copie de l'étudiant pour la Tâche ${prompt.tache} (${prompt.minWords}-${prompt.maxWords} mots).
Réponds STRICTEMENT en JSON valide (sans markdown) avec ce schéma :
{
  "scoreOutOf20": number (0 à 20),
  "estimatedNclc": string (ex: "NCLC 7", "NCLC 9"),
  "summaryZh": string (点评，用简体中文指出优点与扣分点),
  "corrections": [{ "original": string, "corrected": string, "reasonZh": string }],
  "c1Rewrite": string (une version réécrite niveau C1 / NCLC 9+ respectant la consigne)
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `${systemInstruction}\n\nConsigne: ${prompt.promptFr}\n\nCopie de l'étudiant (${wordCount} mots):\n${essay}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          return {
            source: "gemini",
            scoreOutOf20: Number(parsed.scoreOutOf20 ?? 12),
            estimatedNclc: String(parsed.estimatedNclc ?? "NCLC 7"),
            wordCount,
            summaryZh: String(parsed.summaryZh ?? ""),
            corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
            c1Rewrite: String(parsed.c1Rewrite ?? prompt.sampleC1),
          };
        }
      }
    } catch {
      // Fallback to offline evaluator if network or key fails
    }
  }

  // Offline deterministic rubric evaluation
  const inRange = wordCount >= prompt.minWords && wordCount <= prompt.maxWords;
  const connectors = [
    "premièrement",
    "tout d'abord",
    "ensuite",
    "cependant",
    "néanmoins",
    "en outre",
    "par conséquent",
    "en conclusion",
    "d'une part",
    "d'autre part",
    "bien que",
    "afin de",
  ];
  const lower = essay.toLowerCase();
  const usedConnectors = connectors.filter((c) => lower.includes(c));
  const hasAccents = /[éèêëàâçùûôîïœ]/i.test(essay);

  let score = 8;
  if (inRange) score += 4;
  else if (wordCount >= prompt.minWords * 0.7) score += 2;
  score += Math.min(4, usedConnectors.length * 1.5);
  if (hasAccents) score += 2;
  score = Math.min(18, Math.round(score));

  const nclc =
    score >= 16 ? "NCLC 9+" : score >= 14 ? "NCLC 8" : score >= 10 ? "NCLC 7" : "NCLC 5-6";

  const corrections: { original: string; corrected: string; reasonZh: string }[] = [];
  if (!inRange) {
    corrections.push({
      original: `当前字数: ${wordCount} 词`,
      corrected: `要求范围: ${prompt.minWords}–${prompt.maxWords} 词`,
      reasonZh: "TCF 写作字数超出或不足会直接扣分，请调整篇幅。",
    });
  }
  if (!hasAccents) {
    corrections.push({
      original: "未检测到法语重音符号",
      corrected: "请使用下方重音快捷栏补充 é, è, à, ç 等",
      reasonZh: "漏写重音符号在 TCF 评分中属于拼写错误。",
    });
  }
  if (usedConnectors.length < 2) {
    corrections.push({
      original: "逻辑连接词偏少",
      corrected: "建议加入 cependant, par conséquent, en outre, bien que",
      reasonZh: "NCLC 8-9 要求清晰的论证衔接（Cohérence et cohésion）。",
    });
  }

  return {
    source: "offline",
    scoreOutOf20: score,
    estimatedNclc: nclc,
    wordCount,
    summaryZh: `【离线智能规则初评】检测到 ${wordCount} 词，使用了 ${usedConnectors.length} 个高阶逻辑连接词。若在【设置中心】填入免费的 Gemini API Key，可解锁逐句语法精批与个性化改写。`,
    corrections,
    c1Rewrite: prompt.sampleC1,
  };
}

export async function sendSpeakingTurn(
  prompt: SpeakingPrompt,
  history: { role: "user" | "examiner"; text: string }[],
  userText: string,
  apiKey: string
): Promise<{ replyFr: string; feedbackZh: string; source: "gemini" | "offline" }> {
  if (apiKey.trim()) {
    try {
      const systemPrompt = `Tu es un examinateur du TCF Canada (Expression Orale) pour la Tâche ${prompt.tache}.
Sujet: ${prompt.promptFr}
${prompt.roleplayPersona ? `Ton rôle: ${prompt.roleplayPersona}` : ""}
Réponds naturellement en français (2 à 3 phrases maximum pour relancer la conversation), puis donne un bref conseil en chinois simplifié.
Format JSON strict: { "replyFr": "...", "feedbackZh": "..." }`;

      const conversationText = history
        .map((m) => `${m.role === "user" ? "Candidat" : "Examinateur"}: ${m.text}`)
        .join("\n");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `${systemPrompt}\n\nHistorique:\n${conversationText}\nCandidat: ${userText}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.6,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            replyFr: String(parsed.replyFr ?? "Très bien, pouvez-vous développer votre idée ?"),
            feedbackZh: String(parsed.feedbackZh ?? "表达清晰，注意继续使用连接词展开细节。"),
            source: "gemini",
          };
        }
      }
    } catch {
      // fallback
    }
  }

  // Offline conversational examiner follow-up
  const followUps: Record<1 | 2 | 3, string[]> = {
    1: [
      "Merci pour votre présentation. Qu'est-ce qui vous motive particulièrement à vous installer au Canada ?",
      "C'est très intéressant. Pouvez-vous me parler de votre expérience professionnelle actuelle ?",
    ],
    2: [
      "Je comprends votre demande. Pourriez-vous me préciser vos disponibilités et votre budget ?",
      "D'accord, mais avez-vous d'autres questions concernant les modalités d'inscription ?",
    ],
    3: [
      "C'est un point de vue intéressant, mais ne pensez-vous pas que cette mesure pourrait avoir des effets négatifs à long terme ?",
      "Pouvez-vous donner un exemple concret pour illustrer votre argument ?",
    ],
  };
  const pool = followUps[prompt.tache];
  const replyFr = pool[history.length % pool.length];
  return {
    replyFr,
    feedbackZh:
      "【离线考官追问】已收到你的回答（共 " +
      countFrenchWords(userText) +
      " 词）。建议继续用「À mon avis / Par exemple / Cependant」展开。填入 Gemini API Key 可开启实时 AI 深度点评。",
    source: "offline",
  };
}
