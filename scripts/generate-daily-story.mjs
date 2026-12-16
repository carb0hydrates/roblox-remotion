import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {LOCATION_PRESETS, LOCATION_IDS} from './location-presets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const VALID_OUTFITS = [
  'Mayor_Tuxedo',
  'Businessman_Suit',
  'Dark_Suit_Jacket',
  'Office_RedTie',
  'Police_Blue',
  'Police_Dark',
  'Security_Guard',
  'Doctor_LabCoat',
  'Teacher_Suspenders',
  'School_Blazer_Girl',
  'School_Cardigan',
  'Street_Hoodie_Green',
  'Casual_Bacon_Jacket',
  'Waiter_Vest',
  'Chef_Checkered',
  'Hospital_Patient',
  'Worker_HiVis',
  'Mechanic_Coveralls',
  'Pilot_Captain',
];

const VALID_HAIRS = [
  'Black_Messy_Anime',
  'Brown_Floof',
  'Cute_Girl',
  'Blonde',
  'Bacon_Brown',
  'Blonde_Bob',
];

const VALID_FACES = [
  'happy',
  'closedSmile',
  'bigSmile',
  'calmSmile',
  'neutral',
  'simple',
  'smug',
  'yeah',
  'angry',
  'hmph',
  'crying',
  'scared',
  'ohMy',
  'woah',
  'shocked',
  'confused',
  'tired',
  'disgusted',
  'laugh',
  'gen_angry',
  'gen_cry',
  'gen_dizzy',
  'gen_evil',
  'gen_furious',
  'gen_grin',
  'gen_happy',
  'gen_joy',
  'gen_love',
  'gen_neutral',
  'gen_pain',
  'gen_sad',
  'gen_scream',
  'gen_shock',
  'gen_sleep',
  'gen_smug',
  'gen_sob',
  'gen_sus',
  'gen_talk',
  'gen_teary',
  'gen_terror',
  'gen_worried',
  'gen_blushing',
];

const VALID_POSES = [
  'idle',
  'walk',
  'run',
  'talk',
  'wave',
  'shocked',
  'point',
  'sit',
  'think',
  'scared',
  'laugh',
  'angry',
  'sad',
  'nod',
  'crossedArms',
];

const VALID_SFX = [
  'gavel',
  'thud',
  'boom',
  'tick',
  'pop',
  'chime',
  'scan',
  'warn_beep',
  'alarm',
  'siren_short',
  'siren_full',
  'cuffs',
  'soft_drop',
  'finale_swell',
];

const THEME_SEEDS = [
  'a rich bully tries to lock the MC out of the VIP lounge until the MC reveals they own the building',
  'a strict principal bans phones, so the MC puts the principal’s own secret gaming account on the big smartboard',
  'a fake friend leaks a cropped midnight text, until the MC plays the full unedited voice note in front of everyone',
  'a jealous rival breaks the MC’s science project, only to set off the MC’s hidden backup trap',
  'a hallway hall-monitor tries to steal lunch tickets, until the MC shows everyone his secret vault stash',
  'a midnight curfew prank backfires on the bullies when the MC locks them inside the mansion smart-doors',
  'a cocky transfer student bets 10,000 Robux that the MC will fail, then gets exposed by the live scoreboard',
  'a shady mayor raises town taxes to 99 percent, until the MC unlocks the mayor’s secret gold vault on livestream',
  'a mean cheerleader deletes the MC’s talent show track, not knowing the MC already wired the backup speakers',
  'a strict security guard tries to kick the MC out of the mansion party, until the host walks in and bows to the MC',
];

const SKIN_TONES = ['#F2CCA8', '#E6B891', '#F5DEC9', '#D9A077', '#C6865C', '#F8DFC8'];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function stripEmojis(text) {
  return String(text ?? '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeText(text, fallback = '') {
  const cleaned = stripEmojis(text).replace(/[<>]/g, '').trim();
  return cleaned || fallback;
}

function countWords(text) {
  const trimmed = String(text ?? '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function parseGeminiJson(rawText) {
  const withoutFences = String(rawText ?? '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  let parsed;
  try {
    parsed = JSON.parse(withoutFences);
  } catch {
    const start = withoutFences.indexOf('{');
    const end = withoutFences.lastIndexOf('}');
    if (start !== -1 && end > start) {
      parsed = JSON.parse(withoutFences.slice(start, end + 1));
    } else {
      throw new Error('Gemini returned invalid JSON');
    }
  }
  if (Array.isArray(parsed)) parsed = parsed[0];
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    if (!parsed.beats && parsed.story && typeof parsed.story === 'object') parsed = parsed.story;
    if (!parsed.beats && parsed.data && typeof parsed.data === 'object') parsed = parsed.data;
  }
  return parsed;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pick(val, allowed, fallback) {
  return allowed.includes(val) ? val : fallback;
}

async function callGemini(apiKey, topicHint) {
  const startLocation = pickRandom(LOCATION_IDS);
  const startCamera = pickRandom(['centerMedium', 'leftMedium', 'rightMedium', 'establishingWide']);
  const prompt = `You are a viral 9:16 Roblox Shorts director for ages 13-18.
Generate a 20-to-24 beat story JSON about: ${topicHint}.

STRICT RULES:
1. Beat 1 ("hook_1") MUST be < 12 words, dropping straight into action/conflict or a cheeky PG-13 Instagram-safe hook. Start Beat 1 in "${startLocation}" with cameraPreset "${startCamera}" so every video opens with a fresh visual thumbnail. NO slow "In this town..." or "It started like a normal day..." setups.
2. Main Character ("mc") MUST be confident, composed, clever, or overpowered (smug, crossedArms, yeah, calmSmile) who outsmarts the rival/bully/authority.
3. SIMPLE, EASY ENGLISH ONLY: Use short, everyday words that teens actually say out loud. NO complex, formal, or fancy vocabulary (no words like "extort", "sabotage", "orchestrate", "retaliate", "humiliate", "unbeknownst"). Keep sentences clear, punchy, and easy to read fast.
4. Pick varied outfits and hairstyles from the allowed lists—do NOT copy the example JSON outfits/names.
5. NO Unicode emojis anywhere. Clean English dialogue & narration only.
6. Keep each beat text punchy (9 to 16 words) and generate 20 to 24 beats so total video is 80 to 88 seconds (fits both YouTube Shorts and 90s Instagram Reels).
7. Build a richer 5-part arc across multiple locations: Hook (beats 1-3) -> Escalation (beats 4-9) -> Twist/Trap (beats 10-15) -> Confrontation (beats 16-20) -> Payoff/Ending (beats 21-24).
8. Use ONLY these location IDs: ${LOCATION_IDS.join(', ')}.
9. Use ONLY these camera presets per beat: "establishingWide", "centerMedium", "leftMedium", "rightMedium". (Whenever a character speaks, frame that character's slot!)
10. Use ONLY these character slots: "center", "left", "right", "back". Each actor in a beat MUST have a DIFFERENT slot!
11. Use ONLY these poses: ${VALID_POSES.join(', ')}.
12. Use ONLY these faces: ${VALID_FACES.join(', ')}.
13. Use ONLY these sfx: ${VALID_SFX.join(', ')}.
Allowed outfits: ${VALID_OUTFITS.join(', ')}.
Allowed hairs: ${VALID_HAIRS.join(', ')}.

Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "title": "Short punchy YouTube/IG title under 70 chars",
  "description": "1-2 sentence caption with #roblox #robloxstory #shorts",
  "characters": [
    {"id": "mc", "name": "Leo", "outfit": "Street_Hoodie_Green", "hair": "Black_Messy_Anime", "wearingShades": true},
    {"id": "rival", "name": "Bryce", "outfit": "Mayor_Tuxedo", "hair": "Bacon_Brown", "wearingShades": false},
    {"id": "ally", "name": "Maya", "outfit": "School_Blazer_Girl", "hair": "Blonde_Bob", "wearingShades": false}
  ],
  "beats": [
    {
      "id": "hook_1",
      "scene": "hook",
      "speaker": "narrator",
      "text": "She read my midnight text and kicked my door open.",
      "sfx": "boom",
      "location": "DanielBedroom",
      "mood": "night",
      "cameraPreset": "establishingWide",
      "mcSlot": "center", "mcPose": "crossedArms", "mcFace": "smug",
      "rivalSlot": "right", "rivalPose": "angry", "rivalFace": "angry",
      "allySlot": "left", "allyPose": "shocked", "allyFace": "ohMy"
    }
  ]
}`;

  const modelsToTry = process.env.GEMINI_MODEL?.trim()
    ? [process.env.GEMINI_MODEL.trim()]
    : [
        'gemini-4-hydrogen',
        'gemini-3.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
      ];

  const maxAttemptsPerModel = 3;
  let lastErr = '';

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    for (let attempt = 0; attempt < maxAttemptsPerModel; attempt++) {
      console.log(`Calling Gemini model: ${model} (attempt ${attempt + 1}/${maxAttemptsPerModel})`);
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          signal: AbortSignal.timeout(120000),
          body: JSON.stringify({
            contents: [{parts: [{text: prompt}]}],
            generationConfig: {
              temperature: 0.9,
              maxOutputTokens: 8192,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (!res.ok) {
          const errBody = await res.text();
          lastErr = `Gemini API failed for ${model} (${res.status}): ${errBody.slice(0, 400)}`;
          console.warn(lastErr);

          // Non-retryable client/model errors: move to next model immediately
          if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) {
            break;
          }

          if (attempt < maxAttemptsPerModel - 1) {
            const retryAfterSec = Number(res.headers.get('retry-after'));
            const delayMs =
              Number.isFinite(retryAfterSec) && retryAfterSec > 0
                ? Math.min(retryAfterSec * 1000, 30000)
                : 2000 * 2 ** attempt + Math.floor(Math.random() * 500);
            await sleep(delayMs);
          }
          continue;
        }

        const data = await res.json();
        const parts = Array.isArray(data?.candidates?.[0]?.content?.parts)
          ? data.candidates[0].content.parts
          : [];
        // Thinking models (like gemini-4-hydrogen) may return thought parts before the final JSON part
        const nonThoughtTexts = parts
          .filter((p) => p && !p.thought && typeof p.text === 'string' && p.text.trim())
          .map((p) => p.text);
        const rawText =
          nonThoughtTexts.length > 0
            ? nonThoughtTexts[nonThoughtTexts.length - 1]
            : parts.find((p) => typeof p?.text === 'string')?.text;
        if (!rawText) {
          lastErr = `Gemini returned empty response for ${model}`;
          console.warn(lastErr);
          if (attempt < maxAttemptsPerModel - 1) {
            await sleep(1500 * 2 ** attempt);
          }
          continue;
        }

        let parsed;
        try {
          parsed = parseGeminiJson(rawText);
          // Validate structure & duration bounds before accepting
          return buildFilesFromGenerated(parsed);
        } catch (parseErr) {
          console.warn(
            `Format/validation error from ${model}: ${parseErr?.message || parseErr}\nRaw snippet: ${String(rawText).slice(0, 350)}`
          );
          throw parseErr;
        }
      } catch (err) {
        lastErr = `Gemini request/validation error for ${model}: ${err?.message || err}`;
        console.warn(lastErr);
        if (attempt < maxAttemptsPerModel - 1) {
          await sleep(2000 * 2 ** attempt);
        }
      }
    }
  }

  throw new Error(lastErr || 'Gemini API failed');
}

function buildFilesFromGenerated(gen) {
  if (!gen || typeof gen !== 'object' || Array.isArray(gen)) {
    throw new Error('Generated story payload is not a JSON object');
  }

  const title = sanitizeText(gen.title, 'He Tried To Ban Me... Big Mistake').slice(0, 90);
  const description = sanitizeText(
    gen.description,
    `${title} #roblox #robloxstory #shorts #reels`
  ).slice(0, 4000);

  let mcDef = {};
  let rivalDef = {};
  let allyDef = {};
  if (Array.isArray(gen.characters)) {
    const rawChars = gen.characters.filter((c) => c && typeof c === 'object');
    mcDef = rawChars.find((c) => c.id === 'mc') || rawChars[0] || {};
    rivalDef = rawChars.find((c) => c.id === 'rival') || rawChars[1] || {};
    allyDef = rawChars.find((c) => c.id === 'ally') || rawChars[2] || {};
  } else if (gen.characters && typeof gen.characters === 'object') {
    mcDef = gen.characters.mc || {};
    rivalDef = gen.characters.rival || {};
    allyDef = gen.characters.ally || {};
  }

  const characters = [
    {
      id: 'mc',
      name: sanitizeText(mcDef.name, 'Leo'),
      outfit: pick(mcDef.outfit, VALID_OUTFITS, pickRandom(VALID_OUTFITS)),
      hair: pick(mcDef.hair, VALID_HAIRS, pickRandom(VALID_HAIRS)),
      skinColor: pickRandom(SKIN_TONES),
      archetype: 'human',
      wearingShades: typeof mcDef.wearingShades === 'boolean' ? mcDef.wearingShades : true,
      outfitTrim: {collar: true, belt: true, cuffs: true},
      details: {watch: true},
    },
    {
      id: 'rival',
      name: sanitizeText(rivalDef.name, 'Bryce'),
      outfit: pick(rivalDef.outfit, VALID_OUTFITS, pickRandom(VALID_OUTFITS)),
      hair: pick(rivalDef.hair, VALID_HAIRS, pickRandom(VALID_HAIRS)),
      skinColor: pickRandom(SKIN_TONES),
      archetype: 'human',
      wearingShades: typeof rivalDef.wearingShades === 'boolean' ? rivalDef.wearingShades : false,
      outfitTrim: {collar: true, belt: true},
    },
    {
      id: 'ally',
      name: sanitizeText(allyDef.name, 'Maya'),
      outfit: pick(allyDef.outfit, VALID_OUTFITS, pickRandom(VALID_OUTFITS)),
      hair: pick(allyDef.hair, VALID_HAIRS, pickRandom(VALID_HAIRS)),
      skinColor: pickRandom(SKIN_TONES),
      archetype: 'human',
      wearingShades: false,
    },
  ];

  const ttsBeats = [];
  const storyboardBeats = [];

  const validBeats = Array.isArray(gen.beats)
    ? gen.beats.filter((b) => b && typeof b === 'object')
    : [];
  const rawBeats = validBeats.slice(0, 26);
  if (rawBeats.length < 12) {
    throw new Error(`Too few beats generated: ${rawBeats.length} (need 12-26 for 45-88s)`);
  }

  // Keep total word count inside ~120-370 words so helium Kokoro TTS stays within ~45-88s
  let runningWords = 0;
  const boundedBeats = [];
  for (const b of rawBeats) {
    const text = sanitizeText(b.text, 'Wait until you see what happened next.');
    const wc = countWords(text);
    if (boundedBeats.length >= 16 && runningWords + wc > 370) {
      break;
    }
    boundedBeats.push({...b, _sanitizedText: text});
    runningWords += wc;
  }
  if (runningWords < 95) {
    throw new Error(`Story too short (${runningWords} words; need >= 95 words for 30-60s)`);
  }

  boundedBeats.forEach((b, idx) => {
    const id = `beat_${idx + 1}`;
    const locId = LOCATION_IDS.includes(b.location) ? b.location : 'SchoolHallway';
    const preset = LOCATION_PRESETS[locId];

    // Enforce distinct non-clipping slots
    const usedSlots = new Set();
    const claimSlot = (preferred, fallbackOrder) => {
      for (const s of [preferred, ...fallbackOrder]) {
        if (s && preset.slots[s] && !usedSlots.has(s)) {
          usedSlots.add(s);
          return s;
        }
      }
      return 'center';
    };

    const mcSlot = claimSlot(b.mcSlot, ['center', 'left', 'right', 'back']);
    const rivalSlot = claimSlot(b.rivalSlot, ['right', 'left', 'center', 'back']);
    const allySlot = claimSlot(b.allySlot, ['left', 'back', 'right', 'center']);

    const camKey = preset.cameras[b.cameraPreset] ? b.cameraPreset : 'establishingWide';
    const cam = preset.cameras[camKey];

    const speaker = ['narrator', 'mc', 'rival', 'ally'].includes(b.speaker)
      ? b.speaker
      : 'narrator';
    const pitchBoost = speaker === 'rival' ? 0.96 : speaker === 'mc' ? 1.04 : 1.0;

    ttsBeats.push({
      id,
      scene: String(b.scene || (idx === 0 ? 'hook' : 'escalation')),
      speaker,
      text: b._sanitizedText,
      sfx: pick(b.sfx, VALID_SFX, 'pop'),
      pitchBoost,
    });

    storyboardBeats.push({
      id,
      location: locId,
      mood: ['day', 'night', 'sunset', 'alert'].includes(b.mood) ? b.mood : 'day',
      camera: cam,
      actors: {
        mc: {
          pos: preset.slots[mcSlot].pos,
          rotY: preset.slots[mcSlot].rotY,
          pose: pick(b.mcPose, VALID_POSES, 'crossedArms'),
          face: pick(b.mcFace, VALID_FACES, 'smug'),
        },
        rival: {
          pos: preset.slots[rivalSlot].pos,
          rotY: preset.slots[rivalSlot].rotY,
          pose: pick(b.rivalPose, VALID_POSES, 'talk'),
          face: pick(b.rivalFace, VALID_FACES, 'angry'),
        },
        ally: {
          pos: preset.slots[allySlot].pos,
          rotY: preset.slots[allySlot].rotY,
          pose: pick(b.allyPose, VALID_POSES, 'idle'),
          face: pick(b.allyFace, VALID_FACES, 'neutral'),
        },
      },
    });
  });

  return {
    ttsScript: {title, beats: ttsBeats},
    storyboard: {title, description, characters, beats: storyboardBeats},
  };
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.log('GEMINI_API_KEY not set — keeping existing stories/dynamic-story.json');
    return;
  }

  const customTopic = process.env.CUSTOM_TOPIC?.trim();
  const topic =
    customTopic || THEME_SEEDS[Math.floor(Math.random() * THEME_SEEDS.length)];

  console.log(`Generating Roblox Short story for topic: "${topic}"`);
  const {ttsScript, storyboard} = await callGemini(apiKey, topic);

  await fs.mkdir(path.join(ROOT, 'stories'), {recursive: true});
  await fs.mkdir(path.join(ROOT, 'src', 'data'), {recursive: true});

  await fs.writeFile(
    path.join(ROOT, 'stories', 'dynamic-story.json'),
    JSON.stringify(ttsScript, null, 2),
    'utf8'
  );
  await fs.writeFile(
    path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json'),
    JSON.stringify(storyboard, null, 2),
    'utf8'
  );

  console.log(
    `Generated "${ttsScript.title}" with ${ttsScript.beats.length} beats.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
