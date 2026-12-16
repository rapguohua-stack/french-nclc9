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
const IPA_AUDIO_DIR = path.join(AUDIO_DIR, "ipa");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "audio_manifest.ts");

fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(IPA_AUDIO_DIR, { recursive: true });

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
const guided = loadTsDataModule("src/data/guidedCourse.ts");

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

// Collect all unique French texts used across all modules
// Map: rawKey -> { subDir: "" | "ipa", rate: "-15%" | "-18%" }
const textTargets = new Map();
function addTarget(raw, subDir = "", rate = "-15%") {
  const k = raw?.trim();
  if (!k) return;
  if (!textTargets.has(k) || subDir === "ipa") {
    textTargets.set(k, { subDir, rate });
  }
}

// 1. Phonetics (36 IPA syllableDrills & exampleWords -> public/audio/ipa/ at -18%)
for (const a of phonetics.FRENCH_ALPHABET) {
  addTarget(a.letter.split(" ")[0].toLowerCase());
}
for (const acc of phonetics.SPECIAL_ACCENTS) {
  addTarget(acc.example.split(" ")[0].replace(",", ""));
}
for (const item of phonetics.PHONETIC_ITEMS) {
  addTarget(item.syllableDrill, "ipa", "-18%");
  addTarget(item.exampleWord, "ipa", "-18%");
}
for (const mp of phonetics.MINIMAL_PAIRS) {
  addTarget(mp.wordA.split(" ")[0]);
  addTarget(mp.wordB.split(" ")[0]);
}
for (const li of phonetics.LIAISON_EXAMPLES) {
  addTarget(li.written.includes("→") ? li.linkedDisplay : li.written);
}

// 2. Guided Course (Day 1-30 shadowing sentences)
for (const gd of guided.GUIDED_DAYS) {
  addTarget(gd.shadowSentenceFr, "", "-18%");
}

// 3. Vocab
for (const v of vocab.VOCAB_LIST) {
  addTarget(v.article ? `${v.article} ${v.word}` : v.word);
  addTarget(v.exampleFr);
}

// 4. Grammar
for (const st of grammar.GRAMMAR_STAGES) {
  for (const kp of st.keyPoints) {
    addTarget(kp.exampleFr);
  }
}

// 5. Verbs (all 6 tenses x 6 pronouns)
for (const v of verbs.VERB_LIST) {
  for (const tense of Object.keys(v.tenses)) {
    for (const pronoun of Object.keys(v.tenses[tense])) {
      addTarget(`${pronoun.split("/")[0]} ${v.tenses[tense][pronoun]}`);
    }
  }
}

// 6. TCF Exams
for (const co of tcf.LISTENING_ITEMS) {
  for (const s of co.sentences) {
    addTarget(s.fr);
  }
}
for (const ce of tcf.READING_ITEMS) {
  const fullText = ce.paragraphs.map((p) => p.map((t) => t.text).join("")).join(" ");
  addTarget(fullText);
}
for (const ee of tcf.WRITING_PROMPTS) {
  addTarget(ee.sampleC1);
}
for (const eo of tcf.SPEAKING_PROMPTS) {
  addTarget(eo.promptFr);
  for (const exp of eo.keyExpressions) {
    addTarget(exp.fr);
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

async function synthesizeWithEdge(text, rate = "-15%") {
  if (!MsEdgeTTS) throw new Error("msedge-tts unavailable");
  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    "fr-FR-HenriNeural",
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
  );
  const { audioStream } = tts.toStream(text, { rate });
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
const list = Array.from(textTargets.entries());
console.log(`Total unique French items to synthesize: ${list.length}`);

let edgeOk = 0;
let googleOk = 0;
let skippedExisting = 0;
let failed = 0;

for (let i = 0; i < list.length; i++) {
  const [rawKey, { subDir, rate }] = list[i];
  const cleanText = cleanFrenchForTts(rawKey);
  if (!cleanText) continue;

  const filename = makeFilename(rawKey);
  const targetDir = subDir === "ipa" ? IPA_AUDIO_DIR : AUDIO_DIR;
  const urlPrefix = subDir === "ipa" ? "/audio/ipa" : "/audio";
  const outPath = path.join(targetDir, filename);

  if (fs.existsSync(outPath)) {
    const existing = fs.readFileSync(outPath);
    if (isValidMp3Buffer(existing)) {
      manifest[rawKey] = `${urlPrefix}/${filename}`;
      skippedExisting++;
      continue;
    }
  }

  let buf = null;
  try {
    buf = await synthesizeWithEdge(cleanText, rate);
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
  manifest[rawKey] = `${urlPrefix}/${filename}`;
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

// Audit public/audio and public/audio/ipa
const rootFiles = fs.readdirSync(AUDIO_DIR).filter((f) => f.endsWith(".mp3"));
const ipaFiles = fs.readdirSync(IPA_AUDIO_DIR).filter((f) => f.endsWith(".mp3"));
const allSizes = [
  ...rootFiles.map((f) => fs.statSync(path.join(AUDIO_DIR, f)).size),
  ...ipaFiles.map((f) => fs.statSync(path.join(IPA_AUDIO_DIR, f)).size),
];
const tooSmall = allSizes.filter((b) => b <= 2048);

console.log(`\n=== Audio Audit ===`);
console.log(`MP3 files in public/audio/: ${rootFiles.length}`);
console.log(`MP3 files in public/audio/ipa/: ${ipaFiles.length}`);
console.log(`Total MP3 files: ${rootFiles.length + ipaFiles.length}`);
console.log(`Files <= 2048 bytes: ${tooSmall.length}`);
