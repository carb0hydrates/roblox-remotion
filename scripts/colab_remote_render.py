"""Runs inside the Google Colab T4 GPU VM via `colab exec -f scripts/colab_remote_render.py`."""
import os
import shutil
import subprocess
import sys


def run(cmd: str, check: bool = True) -> subprocess.CompletedProcess:
    print(f"+ {cmd}", flush=True)
    proc = subprocess.run(cmd, shell=True, text=True)
    if check and proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {cmd}")
    return proc


def main() -> None:
    os.makedirs("out", exist_ok=True)

    # 1. Unpack Remotion bundle uploaded from GitHub Actions
    if not os.path.exists("build.tar.gz"):
        raise FileNotFoundError("build.tar.gz was not uploaded to the Colab VM")
    run("tar -xzf build.tar.gz")

    # 2. Ensure Node.js 20+ is installed
    node_ok = subprocess.run("node -v", shell=True, capture_output=True, text=True)
    if node_ok.returncode != 0 or not node_ok.stdout.strip().startswith(("v20.", "v22.")):
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs")

    # 3. Ensure Chromium + GPU/EGL system dependencies + ffmpeg are installed
    run(
        "apt-get update -qq && apt-get install -y -qq "
        "ffmpeg libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 libcups2 "
        "libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 "
        "libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2 libegl1 libgles2"
    )

    # 4. Install Remotion CLI locally in Colab workspace (matches repo version)
    if not os.path.exists("node_modules/@remotion/cli"):
        run("npm init -y >/dev/null 2>&1 || true")
        run("npm install --no-save @remotion/cli@4.0.544")

    run("npx remotion browser ensure")

    # 5. Render using Colab T4 GPU (angle-egl), with swangle fallback if needed
    gpu_cmd = (
        "npx remotion render build DynamicStoryShort out/dynamic-story.mp4 "
        "--gl=angle-egl --concurrency=4 --crf=19"
    )
    res = run(gpu_cmd, check=False)
    if res.returncode != 0:
        print("angle-egl failed; falling back to swangle...", flush=True)
        run(
            "npx remotion render build DynamicStoryShort out/dynamic-story.mp4 "
            '--gl=swangle --chromium-flags=\'{"enable-unsafe-swiftshader":true}\' '
            "--scale=0.5 --concurrency=3 --crf=21"
        )
        shutil.move("out/dynamic-story.mp4", "out/dynamic-story-540.mp4")
        run(
            'ffmpeg -y -i out/dynamic-story-540.mp4 -vf "scale=1080:1920:flags=lanczos" '
            "-c:v libx264 -preset veryfast -crf 20 -c:a copy out/dynamic-story.mp4"
        )

    if not os.path.exists("out/dynamic-story.mp4") or os.path.getsize("out/dynamic-story.mp4") == 0:
        raise RuntimeError("Rendered out/dynamic-story.mp4 is missing or empty")

    size_mb = os.path.getsize("out/dynamic-story.mp4") / (1024 * 1024)
    print(f"Colab render complete: out/dynamic-story.mp4 ({size_mb:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
