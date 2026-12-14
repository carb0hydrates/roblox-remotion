import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function getAccessToken(clientId, clientSecret, refreshToken) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    throw new Error(`YouTube OAuth token refresh failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function main() {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    console.log('YouTube credentials not configured — skipping YouTube upload.');
    return;
  }

  const videoPath = path.join(ROOT, 'out', 'dynamic-story.mp4');
  const storyboard = JSON.parse(
    await fs.readFile(path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json'), 'utf8')
  );
  const videoBytes = await fs.readFile(videoPath);

  const title = `${storyboard.title || 'Roblox Story'} #Shorts`.slice(0, 100);
  const description =
    storyboard.description || `${storyboard.title} #roblox #robloxstory #shorts`;
  const privacyStatus = process.env.YOUTUBE_PRIVACY_STATUS || 'public';

  const accessToken = await getAccessToken(clientId, clientSecret, refreshToken);

  // Step 1: Initiate resumable upload
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoBytes.length),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify({
        snippet: {
          title,
          description,
          categoryId: '20', // Gaming
          tags: ['roblox', 'robloxstory', 'shorts', 'robloxshorts'],
        },
        status: {
          privacyStatus,
          selfDeclaredMadeForKids: false,
        },
      }),
    }
  );

  if (!initRes.ok) {
    throw new Error(`YouTube upload init failed (${initRes.status}): ${await initRes.text()}`);
  }

  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube did not return resumable upload URL');
  }

  // Step 2: Upload MP4 bytes
  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBytes.length),
    },
    body: videoBytes,
  });

  if (!uploadRes.ok) {
    throw new Error(`YouTube video upload failed (${uploadRes.status}): ${await uploadRes.text()}`);
  }

  const result = await uploadRes.json();
  console.log(`Uploaded YouTube Short: https://youtube.com/shorts/${result.id} (${privacyStatus})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
