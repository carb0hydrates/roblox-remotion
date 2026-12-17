import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {LOCATION_PRESETS, LOCATION_IDS} from './location-presets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HISTORY_PATH = path.join(ROOT, 'stories', 'history.json');

const VALID_OUTFITS = [
  'Mayor_Tuxedo',
  'Businessman_Suit',
  'Dark_Suit_Jacket',
  'Office_RedTie',
  'Police_Blue',
  'Police_Dark',
  'Security_Guard',
  'Doctor_LabCoat',
  'Hospital_Patient',
  'Teacher_Suspenders',
  'School_Blazer_Girl',
  'School_Cardigan',
  'Street_Hoodie_Green',
  'Casual_Bacon_Jacket',
  'Waiter_Vest',
  'Chef_Checkered',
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

const VALID_HATS = [
  'assets/accessories/hats/Dominus_Of_The_Galaxy_29.glb',
  'assets/accessories/hats/Fedora_Of_A_Peacock_s_Tail_27.glb',
  'assets/accessories/hats/Fedora_Of_The_Future_26.glb',
  'assets/accessories/hats/PirateHat_11.glb',
  'assets/accessories/hats/Police_Hat_14.glb',
  'assets/accessories/hats/ShadowMaskGiver_20.glb',
  'assets/accessories/hats/The_All_See_rs_Glasses_30.glb',
  'assets/accessories/hats/Swirly_Rainbow_28.glb',
  'assets/accessories/hats/Sombrero_08.glb',
  'assets/accessories/hats/Plant_22.glb',
  'assets/accessories/hats/Cake_13.glb',
  'assets/accessories/hats/Hat_1028604_12.glb',
  'assets/accessories/hats/Hat_1029012_04.glb',
  'assets/accessories/hats/Hat_1031481_25.glb',
  'assets/accessories/hats/Hat_1033714_10.glb',
  'assets/accessories/hats/Hat_1037158_06.glb',
  'assets/accessories/hats/Hat_1043443_17.glb',
  'assets/accessories/hats/Hat_1080981_15.glb',
  'assets/accessories/hats/Hat_1082802_05.glb',
  'assets/accessories/hats/Hat_1090406_23.glb',
  'assets/accessories/hats/Hat_1090700_03.glb',
  'assets/accessories/hats/Hat_1223118_24.glb',
  'assets/accessories/hats/Hat_1278979_18.glb',
  'assets/accessories/hats/Hat_1376459_21.glb',
  'assets/accessories/hats/Hat_1376963_19.glb',
  'assets/accessories/hats/Hat_1396351_02.glb',
];

const VALID_ARCHETYPES = [
  'human',
  'angel',
  'superhero',
  'demon',
  'robot',
  'shadow_entity',
  'beast',
  'scp_anomaly',
  'cyborg',
];

const VALID_MODULAR_PROPS = [
  'containment_pod',
  'glowing_portal',
  'floating_monolith',
  'laser_grid',
  'golden_altar',
  'holo_terminal',
  'ritual_circle',
  'crystal_cluster',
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
  'gen_blushing',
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

const GENRE_CATALOG = [
  {
    id: 'scp_containment',
    label: 'SCP Anomaly Containment & Breach',
    preferredLocations: ['SCPContainmentLab', 'SecretSleepBunker', 'SchoolBasement', 'MayorsVault'],
    suggestedArchetypes: ['scp_anomaly', 'shadow_entity', 'cyborg', 'human'],
    themes: [
      'an SCP-style multi-eyed anomaly breaks out of Sector 9, until the calm lead researcher traps it inside its own mirror loop',
      'a rogue containment guard tries to sell a Class-Keter shadow entity, not realizing the MC already reprogrammed the laser grid',
      'a shapeshifting anomaly impersonates the facility director, until the MC exposes its extra shadow on the thermal holo-screen',
      'a midnight lockdown traps three teens inside an underground SCP lab, and the MC outsmarts the stalker entity using decoy beacons',
    ],
  },
  {
    id: 'celestial_war',
    label: 'Angels, Fallen Seraphs & Demon Trials',
    preferredLocations: ['CelestialSanctuary', 'ShadowForest', 'CrystalAbyss', 'MansionInterior'],
    suggestedArchetypes: ['angel', 'demon', 'shadow_entity', 'human'],
    themes: [
      'a fallen archangel tries to steal the Celestial Halo Crown, until a quiet six-winged guardian reveals the crown is a soul-lock',
      'a demon general crashes the Sky Sanctuary trial to humiliate the MC, only to get banished by a hidden golden altar seal',
      'an angel disguised as a high school transfer student gets challenged by a shadow demon in the forest, and unleashes true seraph wings',
      'two rival angels bet their wings on a forbidden portal race, until the demon referee tries to rig the gate and gets outplayed',
    ],
  },
  {
    id: 'cyber_sci_fi',
    label: 'Cyberpunk AI, Robots & Portal Heists',
    preferredLocations: ['CyberNeonArena', 'VIPLounge', 'SecretAuraFarm', 'SCPContainmentLab'],
    suggestedArchetypes: ['robot', 'cyborg', 'superhero', 'human'],
    themes: [
      'a rogue AI war-bot hijacks the Neon Rooftop Arena, until the cyborg MC uploads a backdoor patch mid-duel',
      'a billionaire tech boss replaces human guards with killer robots, not knowing the MC built their master override chip',
      'a cyber-thief steals a glowing portal core from the VIP arcade, only to walk straight into the MC’s holographic decoy room',
      'a street-smart mechanic upgrades a scrapyard robot that outclasses the city’s top cyber-enforcer',
    ],
  },
  {
    id: 'abyss_fantasy',
    label: 'Crystal Abyss, Beasts & Cursed Relics',
    preferredLocations: ['CrystalAbyss', 'ShadowForest', 'SecretAuraFarm', 'SchoolBasement'],
    suggestedArchetypes: ['beast', 'shadow_entity', 'demon', 'human'],
    themes: [
      'an armored beast-tamer unleashes a cavern monster to guard the Crystal Abyss, until the MC speaks the ancient beast command',
      'a greedy treasure hunter shatters a runic monolith in the Shadow Forest, waking a guardian that only obeys the MC',
      'a cursed artifact drains everyone’s aura in the secret underground farm, until the MC reverses the ritual circle',
      'a shadow entity offers a rigged deal for infinite power, and the MC flips the contract fine print against it',
    ],
  },
  {
    id: 'superhero_clash',
    label: 'Superheroes, Villains & Secret Identities',
    preferredLocations: ['RobloxTown', 'CyberNeonArena', 'MansionNeighborhood', 'MayorsVault'],
    suggestedArchetypes: ['superhero', 'cyborg', 'demon', 'human'],
    themes: [
      'a fake celebrity superhero stages robberies for clout, until the unmasked MC stops the real mech-villain in one move',
      'a supervillain freezes the mayor’s gold vault with a laser grid, not realizing the MC already swapped the vault core',
      'a cocky cape-wearing rival mocks the MC’s zero-power suit, until the MC triggers hidden kinetic wings',
      'a villain infiltrates the mansion gala with a shadow cloak, and gets exposed by the MC’s UV spotlight trap',
    ],
  },
  {
    id: 'teen_outsmart',
    label: 'Clever Teen Reversals & Viral Setups',
    preferredLocations: ['SchoolHallway', 'SchoolClassroom', 'SchoolExterior', 'DanielBedroom', 'BakeryInterior', 'MansionInterior'],
    suggestedArchetypes: ['human', 'robot', 'angel'],
    themes: [
      'a rich bully locks the MC out of the midnight bakery VIP room, until the MC reveals the deed is in their name',
      'a strict principal bans phones, so the MC puts the principal’s own secret gaming livestream on the classroom smartboard',
      'a fake friend leaks a cropped midnight text, until the MC plays the full unedited voice note over the hallway speakers',
      'a shady mayor raises town taxes to 99 percent, until the MC unlocks the mayor’s secret gold vault on livestream',
      'everyone wakes up with a glowing number above their head showing how many lies they have left, and the rival hits 0 on stage',
    ],
  },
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

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function sanitizeHex(v, fallback) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : fallback;
}

function sanitizeVec3Clamped(v, min, max, fallback) {
  if (Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(Number(n)))) {
    return [
      clampNum(v[0], min, max, fallback[0]),
      clampNum(v[1], min, max, fallback[1]),
      clampNum(v[2], min, max, fallback[2]),
    ];
  }
  return fallback;
}

function sanitizeCustomAnatomy(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  const out = {};
  if (raw.torsoSize) out.torsoSize = sanitizeVec3Clamped(raw.torsoSize, 0.8, 2.5, [1.5, 2.1, 0.9]);
  if (raw.headSize) out.headSize = sanitizeVec3Clamped(raw.headSize, 0.65, 1.7, [0.95, 1.1, 0.95]);
  if (raw.armSize) out.armSize = sanitizeVec3Clamped(raw.armSize, 0.35, 3.6, [0.6, 2.4, 0.6]);
  if (raw.legSize) out.legSize = sanitizeVec3Clamped(raw.legSize, 0.35, 3.5, [0.65, 2.4, 0.65]);
  if (raw.skinColor) out.skinColor = sanitizeHex(raw.skinColor, '#e2e8f0');
  if (raw.accentColor) out.accentColor = sanitizeHex(raw.accentColor, '#334155');
  if (raw.glowColor) out.glowColor = sanitizeHex(raw.glowColor, '#38bdf8');
  if (typeof raw.horns === 'boolean') out.horns = raw.horns;
  if (typeof raw.claws === 'boolean') out.claws = raw.claws;
  if (typeof raw.spines === 'boolean') out.spines = raw.spines;
  if (typeof raw.visor === 'boolean') out.visor = raw.visor;
  if (typeof raw.halo === 'boolean') out.halo = raw.halo;
  if (typeof raw.tail === 'boolean') out.tail = raw.tail;
  if (typeof raw.cape === 'boolean') out.cape = raw.cape;
  if (typeof raw.auraRing === 'boolean') out.auraRing = raw.auraRing;
  if (typeof raw.containmentCollar === 'boolean') out.containmentCollar = raw.containmentCollar;
  if (['angel', 'demon', 'cyber', 'none'].includes(raw.wings)) out.wings = raw.wings;
  if (raw.multiEyes !== undefined) out.multiEyes = Math.round(clampNum(raw.multiEyes, 2, 6, 2));
  if (raw.tentacles !== undefined) out.tentacles = Math.round(clampNum(raw.tentacles, 0, 4, 0));
  if (raw.heightScale !== undefined) out.heightScale = clampNum(raw.heightScale, 0.85, 1.32, 1.08);
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeSceneProps(rawProps) {
  if (!Array.isArray(rawProps)) return [];
  return rawProps
    .filter((p) => p && typeof p === 'object' && VALID_MODULAR_PROPS.includes(p.type))
    .slice(0, 3)
    .map((p, idx) => {
      const defaultPos = idx === 0 ? [-4.8, 0, -5.4] : idx === 1 ? [4.8, 0, -5.4] : [0, 0, -7.2];
      const rawPos = Array.isArray(p.position) && p.position.length === 3 ? p.position : defaultPos;
      let px = clampNum(rawPos[0], -7.5, 7.5, defaultPos[0]);
      const py = clampNum(rawPos[1], 0, 2.5, 0);
      let pz = clampNum(rawPos[2], -8.5, 3.0, defaultPos[2]);
      // Keep center actor stage clear
      if (Math.abs(px) < 2.4 && pz > -4.2) {
        px = px < 0 ? -4.5 : 4.5;
        pz = -5.2;
      }
      return {
        type: p.type,
        position: [px, py, pz],
        scale: clampNum(p.scale, 0.6, 1.4, 1.0),
        color: sanitizeHex(p.color, '#38bdf8'),
      };
    });
}

// Repairs the two malformations Gemini produces most often: a missing comma
// between adjacent values (e.g. `} {` or `] {` or `"a" "b"`) and trailing commas.
// Only applied when a plain parse has already failed.
function repairJsonText(text) {
  return text
    .replace(/([}\]"0-9el])(\s*\r?\n\s*)(?=["{[])/g, '$1,$2')
    .replace(/([}\]])(\s*)(?=[{[])/g, '$1,$2')
    .replace(/,\s*([}\]])/g, '$1');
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
    if (start === -1 || end <= start) throw new Error('Gemini returned invalid JSON');
    const slice = withoutFences.slice(start, end + 1);
    try {
      parsed = JSON.parse(slice);
    } catch {
      // Repaired text is only used if it parses; otherwise the caller's retry loop
      // asks Gemini again (same as before this repair step existed).
      parsed = JSON.parse(repairJsonText(slice));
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

async function loadHistory() {
  try {
    const raw = await fs.readFile(HISTORY_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveHistory(history, entry) {
  const next = [...history, entry].slice(-20);
  await fs.writeFile(HISTORY_PATH, JSON.stringify(next, null, 2), 'utf8');
}

function selectGenreAndStart(history) {
  const forceGenre = process.env.FORCE_GENRE?.trim();
  const forceLocation = process.env.FORCE_LOCATION?.trim();
  const recentGenres = new Set(history.slice(-3).map((h) => h.genre));
  const recentStarts = new Set(history.slice(-4).map((h) => h.startLocation));

  const genrePool =
    forceGenre && GENRE_CATALOG.some((g) => g.id === forceGenre)
      ? GENRE_CATALOG.filter((g) => g.id === forceGenre)
      : GENRE_CATALOG.filter((g) => !recentGenres.has(g.id));
  const genre = pickRandom(genrePool.length > 0 ? genrePool : GENRE_CATALOG);

  let startLocation;
  if (forceLocation && LOCATION_IDS.includes(forceLocation)) {
    startLocation = forceLocation;
  } else {
    const locPool = genre.preferredLocations.filter((l) => !recentStarts.has(l));
    startLocation = pickRandom(
      locPool.length > 0 ? locPool : genre.preferredLocations.filter((l) => LOCATION_IDS.includes(l)),
    );
  }
  if (!LOCATION_IDS.includes(startLocation)) {
    startLocation = pickRandom(LOCATION_IDS);
  }

  return {genre, startLocation};
}

async function callGemini(apiKey, topicHint, genre, startLocation, history) {
  const startCamera = pickRandom(['centerMedium', 'leftMedium', 'rightMedium', 'establishingWide']);
  const forceNonHuman = process.env.FORCE_NONHUMAN === 'true';
  const charMode = forceNonHuman
    ? 'yes'
    : (process.env.CHARACTER_MODELS || 'auto').trim().toLowerCase();
  const charModeRule =
    charMode === 'no'
      ? 'STRICT HUMAN-ONLY CAST: Every character MUST use archetype "human" (do NOT use angel, scp_anomaly, demon, robot, shadow_entity, beast, or cyborg). Vary humans with different outfits, hats, hair, and heightScale!'
      : charMode === 'yes'
        ? 'MANDATORY NON-HUMAN CAST: At least 2 main characters MUST be non-human archetypes (e.g., angel, scp_anomaly, demon, robot, shadow_entity, beast, cyborg) with creative customAnatomy!'
        : 'Include creative non-human characters (angels, SCP anomalies, demons, robots, shadow entities, beasts, cyborgs) OR distinct humans with varied hats, heights, and outfits fitting this genre!';
  const recentSummary = history
    .slice(-5)
    .map((h) => `- "${h.title}" (genre: ${h.genre}, start: ${h.startLocation}, archetypes: ${(h.archetypesUsed || []).join('/')})`)
    .join('\n');

  const prompt = `You are a creative viral 9:16 Roblox Shorts director for ages 13-18.
Genre: ${genre.label} (${genre.id})
Story premise: ${topicHint}
${charModeRule}

DO NOT REPEAT THESE RECENT VIDEOS (make the plot, characters, locations, and visual vibe completely different):
${recentSummary || '(none yet)'}

STRICT RULES:
1. Beat 1 ("hook_1") MUST be < 12 words, dropping straight into action/conflict or a cheeky PG-13 Instagram-safe hook. Start Beat 1 in "${startLocation}" with cameraPreset "${startCamera}". NO slow "In this town..." setups.
2. Main Character ("mc") MUST be confident, composed, clever, or overpowered (smug, crossedArms, yeah, calmSmile) who outsmarts or dominates the rival/villain/entity.
3. SIMPLE, EASY ENGLISH ONLY: Short, punchy words teens say out loud. NO complex formal vocabulary.
4. CREATIVE CHARACTER & MODEL DESIGN:
   - You can define 3 or 4 named characters: "mc", "rival", "ally", and optional "entity" (e.g. an SCP anomaly, angel boss, demon, mech).
   - For each character, choose "archetype" from: ${VALID_ARCHETYPES.join(', ')}.
   - For "human" characters: choose varied "outfit" (${VALID_OUTFITS.join(', ')}), "hair" (${VALID_HAIRS.join(', ')}), optional "hatPath" (${VALID_HATS.slice(0, 14).join(', ')}), and "heightScale" (0.92 to 1.08).
   - For non-human OR custom-built characters: invent a custom 3D look using "customAnatomy" with any of:
     { "torsoSize": [w,h,d], "headSize": [w,h,d], "armSize": [w,h,d], "legSize": [w,h,d], "skinColor": "#hex", "accentColor": "#hex", "glowColor": "#hex", "wings": "angel|demon|cyber|none", "halo": bool, "horns": bool, "claws": bool, "spines": bool, "visor": bool, "multiEyes": 2-6, "tentacles": 0-4, "tail": bool, "cape": bool, "auraRing": bool, "containmentCollar": bool, "heightScale": 0.9-1.3 }.
5. MODULAR 3D SCENE PROPS & FLOATING HEAD NUMBERS:
   - You may include "sceneProps" at the top level or per beat (1 to 3 props) from: ${VALID_MODULAR_PROPS.join(', ')}, placed on the sides/background (e.g. [-4.8, 0, -5.4] or [4.8, 0, -5.4]) with a hex "color".
   - If the story involves a counter, lies remaining, lives, timer, or score above characters' heads, include optional per-beat "mcHeadNumber", "rivalHeadNumber", "allyHeadNumber", "entityHeadNumber" (short string/number <= 8 chars like "3", "2", "1", "0", or "99%") and optional "mcHeadNumberColor" / "rivalHeadNumberColor" (hex color like "#ef4444" or "#22c55e").
6. NO Unicode emojis anywhere. Clean English dialogue & narration only.
7. Keep each beat text punchy (9 to 16 words) and generate 20 to 24 beats (80 to 88 seconds total).
8. Build a 5-part arc across 2 to 4 different locations: Hook (beats 1-3) -> Escalation (4-9) -> Twist/Trap (10-15) -> Confrontation (16-20) -> Payoff (21-24).
9. Use ONLY these location IDs: ${LOCATION_IDS.join(', ')}.
10. Use ONLY these camera presets per beat: "establishingWide", "centerMedium", "leftMedium", "rightMedium". (Whenever a character speaks, frame that character's slot!)
11. Use ONLY these character slots: "center", "left", "right", "back". Each actor in a beat MUST have a DIFFERENT slot!
12. Use ONLY these poses: ${VALID_POSES.join(', ')}.
13. Use ONLY these faces: ${VALID_FACES.join(', ')}.
14. Use ONLY these sfx: ${VALID_SFX.join(', ')}.
15. CREATIVITY: Before writing, silently brainstorm 3 different story ideas for the premise and build the most surprising one. Avoid clichés and predictable twists. Give each character a distinct voice, a secret motive, and one unexpected detail. Make the twist a reveal the viewer did not see coming.
16. VALID JSON: Put a comma between every array element and every object property. Close every bracket and brace before returning.

Return ONLY valid JSON matching this structure (no markdown fences):
{
  "title": "Short punchy title under 70 chars",
  "description": "1-2 sentence caption with #roblox #robloxstory #shorts",
  "sceneProps": [
    {"type": "containment_pod", "position": [-4.8, 0, -5.4], "scale": 1.0, "color": "#ef4444"}
  ],
  "characters": [
    {"id": "mc", "name": "Kael", "archetype": "angel", "customAnatomy": {"wings": "angel", "halo": true, "auraRing": true, "glowColor": "#fde047", "skinColor": "#f8fafc", "accentColor": "#eab308", "heightScale": 1.1}},
    {"id": "rival", "name": "SCP-409", "archetype": "scp_anomaly", "customAnatomy": {"multiEyes": 6, "tentacles": 3, "containmentCollar": true, "claws": true, "skinColor": "#d6d3d1", "accentColor": "#7f1d1d", "glowColor": "#ef4444", "heightScale": 1.25}},
    {"id": "ally", "name": "Nora", "archetype": "human", "outfit": "Doctor_LabCoat", "hair": "Blonde_Bob", "hatPath": "assets/accessories/hats/The_All_See_rs_Glasses_30.glb", "heightScale": 0.96, "wearingShades": false}
  ],
  "beats": [
    {
      "id": "hook_1",
      "scene": "hook",
      "speaker": "narrator",
      "text": "The containment alarm blared as six glowing eyes opened in the dark.",
      "sfx": "alarm",
      "location": "${startLocation}",
      "mood": "night",
      "cameraPreset": "${startCamera}",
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
        'gemini-3.8-flash',
        'gemini-3.6-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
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
              temperature: 1.0,
              topP: 0.97,
              maxOutputTokens: 8192,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (!res.ok) {
          const errBody = await res.text();
          lastErr = `Gemini API failed for ${model} (${res.status}): ${errBody.slice(0, 400)}`;
          console.warn(lastErr);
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

        const parsed = parseGeminiJson(rawText);
        return buildFilesFromGenerated(parsed, genre, startLocation);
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

function sanitizeCharacterDef(raw, fallbackId, fallbackName, defaultShades = false) {
  const charMode = (process.env.CHARACTER_MODELS || 'auto').trim().toLowerCase();
  const archetype = charMode === 'no' ? 'human' : pick(raw?.archetype, VALID_ARCHETYPES, 'human');
  const customAnatomy = charMode === 'no' ? undefined : sanitizeCustomAnatomy(raw?.customAnatomy);
  const hatPath = typeof raw?.hatPath === 'string' && VALID_HATS.includes(raw.hatPath)
    ? raw.hatPath
    : null;

  return {
    id: fallbackId,
    name: sanitizeText(raw?.name, fallbackName),
    outfit: pick(raw?.outfit, VALID_OUTFITS, pickRandom(VALID_OUTFITS)),
    hair: pick(raw?.hair, VALID_HAIRS, pickRandom(VALID_HAIRS)),
    hatPath,
    skinColor: sanitizeHex(raw?.skinColor, pickRandom(SKIN_TONES)),
    archetype,
    customAnatomy,
    heightScale: clampNum(raw?.heightScale, 0.92, 1.12, 1.0),
    wearingShades: typeof raw?.wearingShades === 'boolean' ? raw.wearingShades : defaultShades,
    outfitTrim: {
      collar: true,
      belt: true,
      cuffs: fallbackId === 'mc',
      accentColor: sanitizeHex(raw?.outfitTrim?.accentColor, '#1e293b'),
    },
    details: fallbackId === 'mc' ? {watch: true} : undefined,
    emissiveEyes: raw?.emissiveEyes ? sanitizeHex(raw.emissiveEyes, '#38bdf8') : undefined,
  };
}

export function buildFilesFromGenerated(gen, genre, startLocation) {
  if (!gen || typeof gen !== 'object' || Array.isArray(gen)) {
    throw new Error('Generated story payload is not a JSON object');
  }

  const title = sanitizeText(gen.title, 'He Broke Containment... Big Mistake').slice(0, 90);
  const description = sanitizeText(
    gen.description,
    `${title} #roblox #robloxstory #shorts #reels`,
  ).slice(0, 4000);

  let mcDef = {};
  let rivalDef = {};
  let allyDef = {};
  let entityDef = null;
  if (Array.isArray(gen.characters)) {
    const rawChars = gen.characters.filter((c) => c && typeof c === 'object');
    mcDef = rawChars.find((c) => c.id === 'mc') || rawChars[0] || {};
    rivalDef = rawChars.find((c) => c.id === 'rival') || rawChars[1] || {};
    allyDef = rawChars.find((c) => c.id === 'ally') || rawChars[2] || {};
    entityDef = rawChars.find((c) => c.id === 'entity') || rawChars[3] || null;
  } else if (gen.characters && typeof gen.characters === 'object') {
    mcDef = gen.characters.mc || {};
    rivalDef = gen.characters.rival || {};
    allyDef = gen.characters.ally || {};
    entityDef = gen.characters.entity || null;
  }

  const characters = [
    sanitizeCharacterDef(mcDef, 'mc', 'Kael', false),
    sanitizeCharacterDef(rivalDef, 'rival', 'Vex', false),
    sanitizeCharacterDef(allyDef, 'ally', 'Nora', false),
  ];
  if (entityDef) {
    characters.push(sanitizeCharacterDef(entityDef, 'entity', 'Anomaly', false));
  }

  const ttsBeats = [];
  const storyboardBeats = [];

  const validBeats = Array.isArray(gen.beats)
    ? gen.beats.filter((b) => b && typeof b === 'object')
    : [];
  const rawBeats = validBeats.slice(0, 26);
  if (rawBeats.length < 12) {
    throw new Error(`Too few beats generated: ${rawBeats.length} (need 12-26 for 45-88s)`);
  }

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

  const topSceneProps = sanitizeSceneProps(gen.sceneProps);
  const locationsUsed = new Set();

  boundedBeats.forEach((b, idx) => {
    const id = `beat_${idx + 1}`;
    const locId = LOCATION_IDS.includes(b.location) ? b.location : startLocation;
    locationsUsed.add(locId);
    const preset = LOCATION_PRESETS[locId];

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
    const entitySlot = entityDef ? claimSlot(b.entitySlot, ['back', 'right', 'left', 'center']) : null;

    const camKey = preset.cameras[b.cameraPreset] ? b.cameraPreset : 'establishingWide';
    const cam = preset.cameras[camKey];

    const validSpeakers = entityDef ? ['narrator', 'mc', 'rival', 'ally', 'entity'] : ['narrator', 'mc', 'rival', 'ally'];
    const speaker = validSpeakers.includes(b.speaker) ? b.speaker : 'narrator';
    const pitchBoost = speaker === 'rival' || speaker === 'entity' ? 0.96 : speaker === 'mc' ? 1.04 : 1.0;

    ttsBeats.push({
      id,
      scene: String(b.scene || (idx === 0 ? 'hook' : 'escalation')),
      speaker,
      text: b._sanitizedText,
      sfx: pick(b.sfx, VALID_SFX, 'pop'),
      pitchBoost,
    });

    const sanitizeHeadNum = (v) => {
      if (v === undefined || v === null) return undefined;
      const s = sanitizeText(String(v), '').slice(0, 10);
      return s || undefined;
    };

    const actors = {
      mc: {
        pos: preset.slots[mcSlot].pos,
        rotY: preset.slots[mcSlot].rotY,
        pose: pick(b.mcPose, VALID_POSES, 'crossedArms'),
        face: pick(b.mcFace, VALID_FACES, 'smug'),
        ...(sanitizeHeadNum(b.mcHeadNumber) ? {headNumber: sanitizeHeadNum(b.mcHeadNumber), headNumberColor: sanitizeHex(b.mcHeadNumberColor, '#facc15')} : {}),
      },
      rival: {
        pos: preset.slots[rivalSlot].pos,
        rotY: preset.slots[rivalSlot].rotY,
        pose: pick(b.rivalPose, VALID_POSES, 'talk'),
        face: pick(b.rivalFace, VALID_FACES, 'angry'),
        ...(sanitizeHeadNum(b.rivalHeadNumber) ? {headNumber: sanitizeHeadNum(b.rivalHeadNumber), headNumberColor: sanitizeHex(b.rivalHeadNumberColor, '#ef4444')} : {}),
      },
      ally: {
        pos: preset.slots[allySlot].pos,
        rotY: preset.slots[allySlot].rotY,
        pose: pick(b.allyPose, VALID_POSES, 'idle'),
        face: pick(b.allyFace, VALID_FACES, 'neutral'),
        ...(sanitizeHeadNum(b.allyHeadNumber) ? {headNumber: sanitizeHeadNum(b.allyHeadNumber), headNumberColor: sanitizeHex(b.allyHeadNumberColor, '#38bdf8')} : {}),
      },
    };
    if (entityDef && entitySlot) {
      actors.entity = {
        pos: preset.slots[entitySlot].pos,
        rotY: preset.slots[entitySlot].rotY,
        pose: pick(b.entityPose, VALID_POSES, 'idle'),
        face: pick(b.entityFace, VALID_FACES, 'angry'),
        ...(sanitizeHeadNum(b.entityHeadNumber) ? {headNumber: sanitizeHeadNum(b.entityHeadNumber), headNumberColor: sanitizeHex(b.entityHeadNumberColor, '#a855f7')} : {}),
      };
    }

    const beatProps = sanitizeSceneProps(b.sceneProps);
    storyboardBeats.push({
      id,
      location: locId,
      mood: ['day', 'night', 'sunset', 'alert'].includes(b.mood) ? b.mood : 'day',
      camera: cam,
      sceneProps: beatProps.length > 0 ? beatProps : topSceneProps,
      actors,
    });
  });

  const bgSeedBase = Math.floor(10000 + Math.random() * 89000);

  return {
    ttsScript: {title, beats: ttsBeats},
    storyboard: {
      title,
      description,
      genre: genre?.id || 'custom',
      bgSeedBase,
      sceneProps: topSceneProps,
      characters,
      beats: storyboardBeats,
    },
    historyEntry: {
      timestamp: new Date().toISOString(),
      genre: genre?.id || 'custom',
      startLocation: storyboardBeats[0]?.location || startLocation,
      locationsUsed: [...locationsUsed],
      archetypesUsed: [...new Set(characters.map((c) => c.archetype))],
      title,
    },
  };
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.log('GEMINI_API_KEY not set — keeping existing stories/dynamic-story.json');
    return;
  }

  const history = await loadHistory();
  const {genre, startLocation} = selectGenreAndStart(history);
  const customTopic = process.env.CUSTOM_TOPIC?.trim();
  const topic = customTopic || pickRandom(genre.themes);

  console.log(
    `Generating Roblox Short [genre=${genre.id}, start=${startLocation}] for topic: "${topic}"`,
  );
  const {ttsScript, storyboard, historyEntry} = await callGemini(
    apiKey,
    topic,
    genre,
    startLocation,
    history,
  );

  await fs.mkdir(path.join(ROOT, 'stories'), {recursive: true});
  await fs.mkdir(path.join(ROOT, 'src', 'data'), {recursive: true});

  await fs.writeFile(
    path.join(ROOT, 'stories', 'dynamic-story.json'),
    JSON.stringify(ttsScript, null, 2),
    'utf8',
  );
  await fs.writeFile(
    path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json'),
    JSON.stringify(storyboard, null, 2),
    'utf8',
  );
  await saveHistory(history, historyEntry);

  console.log(
    `Generated "${ttsScript.title}" (${ttsScript.beats.length} beats, archetypes: ${historyEntry.archetypesUsed.join(', ')})`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
