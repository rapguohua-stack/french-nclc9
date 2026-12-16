import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const PURE_DIR = path.join(ROOT, "public", "audio", "ipa_pure");
const PURE_MANIFEST_PATH = path.join(ROOT, "src", "data", "pure_ipa_manifest.ts");

fs.mkdirSync(PURE_DIR, { recursive: true });

// 36 French IPA phonemes -> Wikimedia Commons File names (with fallbacks)
const IPA_WIKIMEDIA_MAP = [
  // 12 Oral Vowels
  { id: "ipa-i", files: ["Close_front_unrounded_vowel.ogg"] },
  { id: "ipa-e", files: ["Close-mid_front_unrounded_vowel.ogg"] },
  { id: "ipa-eps", files: ["Open-mid_front_unrounded_vowel.ogg"] },
  { id: "ipa-a", files: ["Open_front_unrounded_vowel.ogg"] },
  { id: "ipa-u", files: ["Close_back_rounded_vowel.ogg"] },
  { id: "ipa-o", files: ["Close-mid_back_rounded_vowel.ogg"] },
  { id: "ipa-ɔ", files: ["Open-mid_back_rounded_vowel.ogg"] },
  { id: "ipa-ɑ", files: ["Open_back_unrounded_vowel.ogg"] },
  { id: "ipa-y", files: ["Close_front_rounded_vowel.ogg"] },
  { id: "ipa-ø", files: ["Close-mid_front_rounded_vowel.ogg"] },
  { id: "ipa-œ", files: ["Open-mid_front_rounded_vowel.ogg"] },
  { id: "ipa-ə", files: ["Mid_central_vowel.ogg"] },

  // 4 Nasal Vowels
  { id: "ipa-ɑ̃", files: ["Open_back_unrounded_nasal_vowel.ogg", "Fr-an.ogg", "Open-mid_back_unrounded_nasal_vowel.ogg"] },
  { id: "ipa-ɔ̃", files: ["Close-mid_back_rounded_nasal_vowel.ogg", "Fr-on.ogg", "Open-mid_back_rounded_nasal_vowel.ogg"] },
  { id: "ipa-ɛ̃", files: ["Nasalised_open-mid_front_unrounded_vowel.ogg", "Open-mid_front_unrounded_nasal_vowel.ogg"] },
  { id: "ipa-œ̃", files: ["Open-mid_front_rounded_nasal_vowel.ogg", "Fr-un.ogg"] },

  // 3 Semi-vowels
  { id: "ipa-j", files: ["Palatal_approximant.ogg", "Voiced_palatal_approximant.ogg"] },
  { id: "ipa-w", files: ["Labial-velar_approximant.ogg", "Voiced_labio-velar_approximant.ogg", "Voiced_labial-velar_approximant.ogg"] },
  { id: "ipa-ɥ", files: ["Voiced_labialized_post-palatal_approximant.ogg", "Voiced_labial-palatal_approximant.ogg"] },

  // 17 Consonants
  { id: "ipa-p", files: ["Voiceless_bilabial_plosive.ogg"] },
  { id: "ipa-b", files: ["Voiced_bilabial_plosive.ogg"] },
  { id: "ipa-t", files: ["Voiceless_alveolar_plosive.ogg"] },
  { id: "ipa-d", files: ["Voiced_alveolar_plosive.ogg"] },
  { id: "ipa-k", files: ["Voiceless_velar_plosive.ogg"] },
  { id: "ipa-g", files: ["Voiced_velar_plosive.ogg"] },
  { id: "ipa-f", files: ["Voiceless_labiodental_fricative.ogg"] },
  { id: "ipa-v", files: ["Voiced_labiodental_fricative.ogg"] },
  { id: "ipa-s", files: ["Voiceless_alveolar_sibilant.ogg"] },
  { id: "ipa-z", files: ["Voiced_alveolar_sibilant.ogg"] },
  { id: "ipa-ʃ", files: ["Voiceless_palato-alveolar_sibilant.ogg"] },
  { id: "ipa-ʒ", files: ["Voiced_palato-alveolar_sibilant.ogg"] },
  { id: "ipa-m", files: ["Bilabial_nasal.ogg"] },
  { id: "ipa-n", files: ["Alveolar_nasal.ogg"] },
  { id: "ipa-l", files: ["Alveolar_lateral_approximant.ogg"] },
  { id: "ipa-ɲ", files: ["Palatal_nasal.ogg"] },
  { id: "ipa-ʁ", files: ["Voiced_uvular_fricative.ogg"] },
];

const ASCII_FILENAME_MAP = {
  "ipa-i": "ipa-i.mp3",
  "ipa-e": "ipa-e.mp3",
  "ipa-eps": "ipa-eps.mp3",
  "ipa-a": "ipa-a.mp3",
  "ipa-u": "ipa-u.mp3",
  "ipa-o": "ipa-o.mp3",
  "ipa-ɔ": "ipa-open-o.mp3",
  "ipa-ɑ": "ipa-back-a.mp3",
  "ipa-y": "ipa-y.mp3",
  "ipa-ø": "ipa-eu-closed.mp3",
  "ipa-œ": "ipa-eu-open.mp3",
  "ipa-ə": "ipa-schwa.mp3",
  "ipa-ɑ̃": "ipa-nasal-an.mp3",
  "ipa-ɔ̃": "ipa-nasal-on.mp3",
  "ipa-ɛ̃": "ipa-nasal-in.mp3",
  "ipa-œ̃": "ipa-nasal-un.mp3",
  "ipa-j": "ipa-j.mp3",
  "ipa-w": "ipa-w.mp3",
  "ipa-ɥ": "ipa-ui-glide.mp3",
  "ipa-p": "ipa-p.mp3",
  "ipa-b": "ipa-b.mp3",
  "ipa-t": "ipa-t.mp3",
  "ipa-d": "ipa-d.mp3",
  "ipa-k": "ipa-k.mp3",
  "ipa-g": "ipa-g.mp3",
  "ipa-f": "ipa-f.mp3",
  "ipa-v": "ipa-v.mp3",
  "ipa-s": "ipa-s.mp3",
  "ipa-z": "ipa-z.mp3",
  "ipa-ʃ": "ipa-sh.mp3",
  "ipa-ʒ": "ipa-zh.mp3",
  "ipa-m": "ipa-m.mp3",
  "ipa-n": "ipa-n.mp3",
  "ipa-l": "ipa-l.mp3",
  "ipa-ɲ": "ipa-gn.mp3",
  "ipa-ʁ": "ipa-r-uvular.mp3",
};

function isValidAudioBuffer(buf) {
  if (!buf || buf.length < 2048) return false;
  const headStr = buf.subarray(0, 64).toString("utf8").trimStart().toLowerCase();
  if (
    headStr.startsWith("<!doctype") ||
    headStr.startsWith("<html") ||
    headStr.startsWith("{")
  ) {
    return false;
  }
  return true;
}

async function fetchWikimediaMp3(wikiFilename) {
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=File:${encodeURIComponent(
    wikiFilename
  )}&prop=imageinfo&iiprop=url&format=json`;

  const apiRes = await fetch(apiUrl, {
    headers: {
      "User-Agent": "FrenchNCLC9Bot/1.0 (https://french-nclc9.pages.dev)",
    },
  });
  if (!apiRes.ok) throw new Error(`API HTTP ${apiRes.status}`);
  const data = await apiRes.json();
  const pages = data?.query?.pages;
  if (!pages) throw new Error("No pages in API response");
  const page = Object.values(pages)[0];
  const origUrl = page?.imageinfo?.[0]?.url;
  if (!origUrl) throw new Error(`No URL found for ${wikiFilename}`);

  // Build Wikimedia official MP3 transcode URL:
  // https://upload.wikimedia.org/wikipedia/commons/x/xy/File.ogg
  // -> https://upload.wikimedia.org/wikipedia/commons/transcoded/x/xy/File.ogg/File.ogg.mp3
  const baseName = origUrl.split("/").pop();
  const transcodedUrl =
    origUrl.replace("/wikipedia/commons/", "/wikipedia/commons/transcoded/") +
    `/${baseName}.mp3`;

  const mp3Res = await fetch(transcodedUrl, {
    headers: {
      "User-Agent": "FrenchNCLC9Bot/1.0 (https://french-nclc9.pages.dev)",
    },
  });
  if (mp3Res.ok) {
    const buf = Buffer.from(new Uint8Array(await mp3Res.arrayBuffer()));
    if (isValidAudioBuffer(buf)) return buf;
  }

  // Fallback: try original OGG if MP3 transcode is missing
  const origRes = await fetch(origUrl, {
    headers: {
      "User-Agent": "FrenchNCLC9Bot/1.0 (https://french-nclc9.pages.dev)",
    },
  });
  if (!origRes.ok) throw new Error(`Download failed HTTP ${origRes.status}`);
  const origBuf = Buffer.from(new Uint8Array(await origRes.arrayBuffer()));
  if (!isValidAudioBuffer(origBuf)) {
    throw new Error(`Invalid audio buffer (${origBuf.length} bytes)`);
  }
  return origBuf;
}

const manifest = {};
let okCount = 0;
let failCount = 0;

for (const entry of IPA_WIKIMEDIA_MAP) {
  const localName = ASCII_FILENAME_MAP[entry.id];
  const outPath = path.join(PURE_DIR, localName);

  if (fs.existsSync(outPath) && isValidAudioBuffer(fs.readFileSync(outPath))) {
    manifest[entry.id] = `/audio/ipa_pure/${localName}`;
    okCount++;
    continue;
  }

  let downloaded = null;
  for (const candidate of entry.files) {
    await new Promise((r) => setTimeout(r, 700));
    try {
      downloaded = await fetchWikimediaMp3(candidate);
      console.log(`OK ${entry.id} <- ${candidate} (${downloaded.length} bytes)`);
      break;
    } catch (err) {
      console.warn(`Retry ${entry.id} (${candidate}): ${err.message}`);
    }
  }

  if (downloaded) {
    fs.writeFileSync(outPath, downloaded);
    manifest[entry.id] = `/audio/ipa_pure/${localName}`;
    okCount++;
  } else {
    console.error(`FAILED ${entry.id}`);
    failCount++;
  }
}

const tsContent = `// Auto-generated by scripts/fetch-pure-ipa.mjs
export const PURE_IPA_MANIFEST: Record<string, string> = ${JSON.stringify(
  manifest,
  null,
  2
)};
`;
fs.writeFileSync(PURE_MANIFEST_PATH, tsContent, "utf8");

const files = fs.readdirSync(PURE_DIR).filter((f) => f.endsWith(".mp3"));
const sizes = files.map((f) => fs.statSync(path.join(PURE_DIR, f)).size);
const tooSmall = sizes.filter((s) => s <= 2048);

console.log(`\n=== Pure IPA Audio Audit ===`);
console.log(`OK: ${okCount}/36, Failed: ${failCount}`);
console.log(`Files in public/audio/ipa_pure/: ${files.length}`);
console.log(
  `Size range: ${sizes.length ? Math.min(...sizes) : 0} .. ${
    sizes.length ? Math.max(...sizes) : 0
  } bytes`
);
console.log(`Files <= 2048 bytes: ${tooSmall.length}`);
