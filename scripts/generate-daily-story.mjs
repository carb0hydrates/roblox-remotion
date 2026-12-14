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
  'a strict principal bans phones, so the MC air-drops the principal’s own secret gaming account onto the smartboard',
  'a fake friend leaks a cropped midnight text, until the MC plays the full unedited voice note in front of everyone',
  'a jealous rival sabotages the MC’s science/esports project, only to trigger the MC’s hidden backup trap',
  'a hallway hall-monitor tries to extort lunch money/tickets, until the MC exposes their secret vault stash',
  'a midnight curfew prank goes wrong for the bullies when the MC turns the mansion smart-locks against them',
];

function stripEmojis(text) {
  return String(text ?? '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(val, allowed, fallback) {
  return allowed.includes(val) ? val : fallback;
}

async function callGemini(apiKey, topicHint) {
  const prompt = `You are a viral 9:16 Roblox Shorts director for ages 13-18.
Generate a 12-to-14 beat story JSON about: ${topicHint}.

STRICT RULES:
1. Beat 1 ("hook_1") MUST be < 12 words, dropping straight into action/conflict or a cheeky PG-13 Instagram-safe hook. NO slow "In this town..." or "It started like a normal day..." setups.
2. Main Character ("mc") MUST be confident, composed, clever, or overpowered (smug, crossedArms, yeah, calmSmile) who outsmarts the rival/bully/authority.
3. NO Unicode emojis anywhere. Clean English dialogue & narration only.
4. Keep each beat text punchy (7 to 16 words) so total video is 35 to 52 seconds.
5. Use ONLY these location IDs: ${LOCATION_IDS.join(', ')}.
6. Use ONLY these camera presets per beat: "establishingWide", "centerMedium", "leftMedium", "rightMedium". (Whenever a character speaks, frame that character's slot!)
7. Use ONLY these character slots: "center", "left", "right", "back". Each actor in a beat MUST have a DIFFERENT slot!
8. Use ONLY these poses: ${VALID_POSES.join(', ')}.
9. Use ONLY these faces: ${VALID_FACES.join(', ')}.
10. Use ONLY these sfx: ${VALID_SFX.join(', ')}.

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

  const modelsToTry = process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL]
    : ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];

  let res;
  let lastErr = '';
  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    console.log(`Calling Gemini model: ${model}`);
    res = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        contents: [{parts: [{text: prompt}]}],
        generationConfig: {
          temperature: 0.9,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (res.ok) break;
    lastErr = `Gemini API failed for ${model} (${res.status}): ${await res.text()}`;
    console.warn(lastErr);
  }

  if (!res || !res.ok) {
    throw new Error(lastErr || 'Gemini API failed');
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned empty response');
  }

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  return JSON.parse(cleaned);
}

function buildFilesFromGenerated(gen) {
  const title = stripEmojis(gen.title || 'He Tried To Ban Me... Big Mistake').slice(0, 90);
  const description = stripEmojis(
    gen.description || `${title} #roblox #robloxstory #shorts #reels`
  );

  const rawChars = Array.isArray(gen.characters) ? gen.characters : [];
  const mcDef = rawChars.find((c) => c.id === 'mc') || {};
  const rivalDef = rawChars.find((c) => c.id === 'rival') || {};
  const allyDef = rawChars.find((c) => c.id === 'ally') || {};

  const characters = [
    {
      id: 'mc',
      name: stripEmojis(mcDef.name || 'Leo'),
      outfit: pick(mcDef.outfit, VALID_OUTFITS, 'Street_Hoodie_Green'),
      hair: pick(mcDef.hair, VALID_HAIRS, 'Black_Messy_Anime'),
      skinColor: '#F2CCA8',
      archetype: 'human',
      wearingShades: Boolean(mcDef.wearingShades ?? true),
      outfitTrim: {collar: true, belt: true, cuffs: true},
      details: {watch: true},
    },
    {
      id: 'rival',
      name: stripEmojis(rivalDef.name || 'Bryce'),
      outfit: pick(rivalDef.outfit, VALID_OUTFITS, 'Mayor_Tuxedo'),
      hair: pick(rivalDef.hair, VALID_HAIRS, 'Bacon_Brown'),
      skinColor: '#E6B891',
      archetype: 'human',
      wearingShades: Boolean(rivalDef.wearingShades ?? false),
      outfitTrim: {collar: true, belt: true},
    },
    {
      id: 'ally',
      name: stripEmojis(allyDef.name || 'Maya'),
      outfit: pick(allyDef.outfit, VALID_OUTFITS, 'School_Blazer_Girl'),
      hair: pick(allyDef.hair, VALID_HAIRS, 'Blonde_Bob'),
      skinColor: '#F5DEC9',
      archetype: 'human',
      wearingShades: false,
    },
  ];

  const ttsBeats = [];
  const storyboardBeats = [];

  const rawBeats = Array.isArray(gen.beats) ? gen.beats.slice(0, 16) : [];
  if (rawBeats.length < 6) {
    throw new Error(`Too few beats generated: ${rawBeats.length}`);
  }

  rawBeats.forEach((b, idx) => {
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
      text: stripEmojis(b.text || 'Wait until you see what happened next.'),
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
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('GEMINI_API_KEY not set — keeping existing stories/dynamic-story.json');
    return;
  }

  const customTopic = process.env.CUSTOM_TOPIC?.trim();
  const topic =
    customTopic || THEME_SEEDS[Math.floor(Math.random() * THEME_SEEDS.length)];

  console.log(`Generating Roblox Short story for topic: "${topic}"`);
  const generated = await callGemini(apiKey, topic);
  const {ttsScript, storyboard} = buildFilesFromGenerated(generated);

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
