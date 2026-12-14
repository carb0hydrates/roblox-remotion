import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const GRAPH_BASE = 'https://graph.facebook.com/v21.0';

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const accessToken = process.env.IG_ACCESS_TOKEN;
  const igUserId = process.env.IG_USER_ID;
  const videoUrl = process.env.VIDEO_PUBLIC_URL;

  if (!accessToken || !igUserId || !videoUrl) {
    console.log(
      'Instagram credentials or VIDEO_PUBLIC_URL not configured — skipping Instagram upload.'
    );
    return;
  }

  const storyboard = JSON.parse(
    await fs.readFile(path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json'), 'utf8')
  );
  const caption =
    storyboard.description || `${storyboard.title} #roblox #robloxstory #reels`;

  // Step 1: Create Reels media container
  const createRes = await fetch(`${GRAPH_BASE}/${igUserId}/media`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      media_type: 'REELS',
      video_url: videoUrl,
      caption,
      share_to_feed: true,
      access_token: accessToken,
    }),
  });

  if (!createRes.ok) {
    throw new Error(`IG media container failed (${createRes.status}): ${await createRes.text()}`);
  }
  const {id: creationId} = await createRes.json();
  console.log(`Created IG media container: ${creationId}`);

  // Step 2: Poll until processing finishes
  for (let attempt = 0; attempt < 30; attempt++) {
    await sleep(5000);
    const statusRes = await fetch(
      `${GRAPH_BASE}/${creationId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`
    );
    if (!statusRes.ok) continue;
    const statusData = await statusRes.json();
    console.log(`IG container status (${attempt + 1}/30): ${statusData.status_code}`);
    if (statusData.status_code === 'FINISHED') break;
    if (statusData.status_code === 'ERROR') {
      throw new Error(`IG container processing failed: ${JSON.stringify(statusData)}`);
    }
  }

  // Step 3: Publish Reel
  const pubRes = await fetch(`${GRAPH_BASE}/${igUserId}/media_publish`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      creation_id: creationId,
      access_token: accessToken,
    }),
  });

  if (!pubRes.ok) {
    throw new Error(`IG publish failed (${pubRes.status}): ${await pubRes.text()}`);
  }
  const pubData = await pubRes.json();
  console.log(`Published Instagram Reel! Media ID: ${pubData.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
