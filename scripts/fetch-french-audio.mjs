import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import vm from "node:vm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "audio_manifest.ts");

fs.mkdirSync(AUDIO_DIR, { recursive: true });

function loadTsDataModule(rel) {
  const fullPath = path.join(ROOT, rel);
  const src = fs
    .readFileSync(fullPath, "utf8")
    .replace(/import\s+[\s\S]*?from\s+["']@\/types["'];?/g, "");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  const mod = { exports: {} };
  const fn = new Function("exports", "module", outputText);
  fn(mod.exports, mod);
  return mod.exports;
}

const phonetics = loadTsDataModule("src/data/phonetics.ts");
const vocab = loadTsDataModule("src/data/vocab.ts");
const grammar = loadTsDataModule("src/data/grammar.ts");
const verbs = loadTsDataModule("src/data/verbs.ts");
const tcf = loadTsDataModule("src/data/tcf_exams.ts");

function cleanFrenchForTts(raw) {
  return raw
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\/[^/]*\//g, " ")
    .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g, " ")
    .replace(/→/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidMp3Buffer(buf) {
  if (!buf || buf.length < 2048) return false;
  // Reject HTML/text error responses
  const headStr = buf.subarray(0, 64).toString("utf8").trimStart().toLowerCase();
  if (headStr.startsWith("<!doctype") || headStr.startsWith("<html") || headStr.startsWith("{")) {
    return false;
  }
  // Check ID3 tag ("ID3") or MPEG frame sync (0xFF 0xE0..0xFF)
  const isId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const isMpegSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  return isId3 || isMpegSync;
}

function makeFilename(text) {
  const hash = crypto.createHash("sha1").update(text).digest("hex").slice(0, 10);
  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return `${slug || "fr"}-${hash}.mp3`;
}

// Collect all unique French texts used across all 5 modules
const rawTexts = new Set();

// 1. Phonetics
for (const a of phonetics.FRENCH_ALPHABET) {
  rawTexts.add(a.letter.split(" ")[0].toLowerCase());
}
for (const acc of phonetics.SPECIAL_ACCENTS) {
  rawTexts.add(acc.example.split(" ")[0].replace(",", ""));
}
for (const item of phonetics.PHONETIC_ITEMS) {
  rawTexts.add(item.exampleWord);
}
for (const mp of phonetics.MINIMAL_PAIRS) {
  rawTexts.add(mp.wordA.split(" ")[0]);
  rawTexts.add(mp.wordB.split(" ")[0]);
}
for (const li of phonetics.LIAISON_EXAMPLES) {
  rawTexts.add(li.written.includes("→") ? li.linkedDisplay : li.written);
}

// 2. Vocab
for (const v of vocab.VOCAB_LIST) {
  rawTexts.add(v.article ? `${v.article} ${v.word}` : v.word);
  rawTexts.add(v.exampleFr);
}

// 3. Grammar
for (const st of grammar.GRAMMAR_STAGES) {
  for (const kp of st.keyPoints) {
    rawTexts.add(kp.exampleFr);
  }
}

// 4. Verbs (all 6 tenses x 6 pronouns)
for (const v of verbs.VERB_LIST) {
  for (const tense of Object.keys(v.tenses)) {
    for (const pronoun of Object.keys(v.tenses[tense])) {
      rawTexts.add(`${pronoun.split("/")[0]} ${v.tenses[tense][pronoun]}`);
    }
  }
}

// 5. TCF Exams
for (const co of tcf.LISTENING_ITEMS) {
  for (const s of co.sentences) {
    rawTexts.add(s.fr);
  }
}
for (const ce of tcf.READING_ITEMS) {
  const fullText = ce.paragraphs.map((p) => p.map((t) => t.text).join("")).join(" ");
  rawTexts.add(fullText);
}
for (const ee of tcf.WRITING_PROMPTS) {
  rawTexts.add(ee.sampleC1);
}
for (const eo of tcf.SPEAKING_PROMPTS) {
  rawTexts.add(eo.promptFr);
  for (const exp of eo.keyExpressions) {
    rawTexts.add(exp.fr);
  }
}

// Try loading msedge-tts
let MsEdgeTTS = null;
let OUTPUT_FORMAT = null;
try {
  const mod = await import("msedge-tts");
  MsEdgeTTS = mod.MsEdgeTTS;
  OUTPUT_FORMAT = mod.OUTPUT_FORMAT;
} catch {
  console.warn("msedge-tts not available, will use Google Translate TTS fallback.");
}

async function synthesizeWithEdge(text) {
  if (!MsEdgeTTS) throw new Error("msedge-tts unavailable");
  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    "fr-FR-HenriNeural",
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
  );
  const { audioStream } = tts.toStream(text, { rate: "-15%" });
  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(chunk);
  }
  const buf = Buffer.concat(chunks);
  if (!isValidMp3Buffer(buf)) {
    throw new Error(`Invalid MP3 buffer from Edge TTS (${buf.length} bytes)`);
  }
  return buf;
}

function splitTextForGoogle(text, maxLen = 180) {
  if (text.length <= maxLen) return [text];
  const parts = [];
  const sentences = text.split(/(?<=[.!?])\s+/);
  let current = "";
  for (const s of sentences) {
    if ((current + " " + s).trim().length <= maxLen) {
      current = (current + " " + s).trim();
    } else {
      if (current) parts.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const words = s.split(/\s+/);
        let chunk = "";
        for (const w of words) {
          if ((chunk + " " + w).trim().length <= maxLen) {
            chunk = (chunk + " " + w).trim();
          } else {
            if (chunk) parts.push(chunk);
            chunk = w;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) parts.push(current);
  return parts;
}

async function synthesizeWithGoogle(text) {
  const chunks = splitTextForGoogle(text, 180);
  const buffers = [];
  for (const part of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=fr&q=${encodeURIComponent(
      part
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (!res.ok) {
      throw new Error(`Google TTS HTTP ${res.status}`);
    }
    const arr = new Uint8Array(await res.arrayBuffer());
    const buf = Buffer.from(arr);
    if (!isValidMp3Buffer(buf)) {
      throw new Error(`Invalid MP3 from Google TTS (${buf.length} bytes)`);
    }
    buffers.push(buf);
  }
  return Buffer.concat(buffers);
}

const manifest = {};
const list = Array.from(rawTexts).filter((t) => t && t.trim().length > 0);
console.log(`Total unique French items to synthesize: ${list.length}`);

let edgeOk = 0;
let googleOk = 0;
let skippedExisting = 0;
let failed = 0;

for (let i = 0; i < list.length; i++) {
  const rawKey = list[i].trim();
  const cleanText = cleanFrenchForTts(rawKey);
  if (!cleanText) continue;

  const filename = makeFilename(rawKey);
  const outPath = path.join(AUDIO_DIR, filename);

  if (fs.existsSync(outPath)) {
    const existing = fs.readFileSync(outPath);
    if (isValidMp3Buffer(existing)) {
      manifest[rawKey] = `/audio/${filename}`;
      skippedExisting++;
      continue;
    }
  }

  let buf = null;
  try {
    buf = await synthesizeWithEdge(cleanText);
    edgeOk++;
  } catch {
    try {
      buf = await synthesizeWithGoogle(cleanText);
      googleOk++;
    } catch (err) {
      console.error(`FAILED [${i + 1}/${list.length}] "${cleanText}":`, err.message);
      failed++;
      continue;
    }
  }

  fs.writeFileSync(outPath, buf);
  manifest[rawKey] = `/audio/${filename}`;
  if ((i + 1) % 25 === 0 || i === list.length - 1) {
    console.log(`Progress: ${i + 1}/${list.length} (edge=${edgeOk}, google=${googleOk}, cached=${skippedExisting}, failed=${failed})`);
  }
}

// Write src/data/audio_manifest.ts
const tsContent = `// Auto-generated by scripts/fetch-french-audio.mjs — do not edit manually
export const AUDIO_MANIFEST: Record<string, string> = ${JSON.stringify(
  manifest,
  null,
  2
)};

export const AUDIO_COUNT = ${Object.keys(manifest).length};
`;
fs.writeFileSync(MANIFEST_PATH, tsContent, "utf8");

// Audit public/audio
const files = fs.readdirSync(AUDIO_DIR).filter((f) => f.endsWith(".mp3"));
const sizes = files.map((f) => ({
  name: f,
  bytes: fs.statSync(path.join(AUDIO_DIR, f)).size,
}));
const tooSmall = sizes.filter((s) => s.bytes <= 2048);
const minBytes = sizes.length ? Math.min(...sizes.map((s) => s.bytes)) : 0;
const maxBytes = sizes.length ? Math.max(...sizes.map((s) => s.bytes)) : 0;

console.log(`\n=== Audio Audit ===`);
console.log(`MP3 files in public/audio/: ${files.length}`);
console.log(`Size range: ${minBytes} bytes .. ${maxBytes} bytes`);
console.log(`Files <= 2048 bytes: ${tooSmall.length}`);
if (tooSmall.length > 0) {
  console.log("Too small files:", tooSmall);
}
