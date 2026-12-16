import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const GRAPH_FB_BASE = 'https://graph.facebook.com/v21.0';
const GRAPH_IG_BASE = 'https://graph.instagram.com/v21.0';

async function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  let raw;
  try {
    raw = await fs.readFile(envPath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  await loadEnvLocal();

  const accessToken = process.env.IG_ACCESS_TOKEN?.trim();
  const igUserId = process.env.IG_USER_ID?.trim();
  const videoUrl = process.env.VIDEO_PUBLIC_URL?.trim();

  if (!accessToken || !igUserId || !videoUrl) {
    console.log(
      'Instagram credentials or VIDEO_PUBLIC_URL not configured — skipping Instagram upload.'
    );
    return;
  }

  const storyboardPath = process.env.STORYBOARD_PATH
    ? path.resolve(ROOT, process.env.STORYBOARD_PATH)
    : path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json');
  const storyboard = JSON.parse(await fs.readFile(storyboardPath, 'utf8'));
  const rawCaption =
    storyboard.description || `${storyboard.title || 'Roblox Story'} #roblox #robloxstory #reels`;
  const caption = String(rawCaption).trim().slice(0, 2200);

  const graphBase = accessToken.startsWith('IG') ? GRAPH_IG_BASE : GRAPH_FB_BASE;
  console.log(`Using Instagram Graph endpoint: ${graphBase}`);

  // Step 1: Create Reels media container (pick a varied mid-action cover frame instead of frame 0)
  const thumbOffsetMs = Math.floor(Math.random() * 15000) + 3000;
  const createRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      media_type: 'REELS',
      video_url: videoUrl,
      caption,
      thumb_offset: thumbOffsetMs,
      share_to_feed: true,
      access_token: accessToken,
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!createRes.ok) {
    throw new Error(`IG media container failed (${createRes.status}): ${await createRes.text()}`);
  }
  const createData = await createRes.json();
  const creationId = createData?.id;
  if (!creationId) {
    throw new Error(`IG media container response missing id: ${JSON.stringify(createData)}`);
  }
  console.log(`Created IG media container: ${creationId}`);

  // Step 2: Poll until processing finishes
  const maxAttempts = 30;
  let lastStatus = 'UNKNOWN';
  let finished = false;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await sleep(5000);
    const statusRes = await fetch(
      `${graphBase}/${encodeURIComponent(creationId)}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`,
      {signal: AbortSignal.timeout(30_000)}
    );
    if (!statusRes.ok) {
      const errBody = await statusRes.text();
      console.warn(
        `IG status check failed (${attempt + 1}/${maxAttempts}) HTTP ${statusRes.status}: ${errBody}`
      );
      if (statusRes.status === 401 || statusRes.status === 403) {
        throw new Error(`IG status check unauthorized (${statusRes.status}): ${errBody}`);
      }
      continue;
    }
    const statusData = await statusRes.json();
    lastStatus = statusData?.status_code || 'UNKNOWN';
    console.log(`IG container status (${attempt + 1}/${maxAttempts}): ${lastStatus}`);
    if (lastStatus === 'FINISHED') {
      finished = true;
      break;
    }
    if (lastStatus === 'PUBLISHED') {
      console.log(`IG container ${creationId} is already PUBLISHED.`);
      return;
    }
    if (lastStatus === 'ERROR' || lastStatus === 'EXPIRED') {
      throw new Error(`IG container processing failed (${lastStatus}): ${JSON.stringify(statusData)}`);
    }
  }

  if (!finished) {
    throw new Error(
      `IG container ${creationId} did not finish processing within ${(maxAttempts * 5)}s (last status: ${lastStatus})`
    );
  }

  // Step 3: Publish Reel (retry briefly for transient propagation delays right after FINISHED)
  let pubData = null;
  let lastPublishErr = null;
  for (let pubAttempt = 1; pubAttempt <= 3; pubAttempt++) {
    const pubRes = await fetch(`${graphBase}/${encodeURIComponent(igUserId)}/media_publish`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        creation_id: creationId,
        access_token: accessToken,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (pubRes.ok) {
      pubData = await pubRes.json();
      break;
    }

    const errText = await pubRes.text();
    lastPublishErr = `IG publish failed (${pubRes.status}): ${errText}`;
    if (pubRes.status === 401 || pubRes.status === 403 || pubAttempt === 3) {
      throw new Error(lastPublishErr);
    }
    console.warn(`${lastPublishErr} — retrying publish (${pubAttempt}/3)...`);
    await sleep(4000);
  }

  if (!pubData?.id) {
    throw new Error(`IG publish succeeded but response missing id: ${JSON.stringify(pubData)}`);
  }
  console.log(`Published Instagram Reel! Media ID: ${pubData.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
