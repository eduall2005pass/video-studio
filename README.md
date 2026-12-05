# Video Studio (`eduall2005pass/video-studio`)

Hands-free, GitHub-synced professional video editing & motion graphics studio powered by **Remotion 4** + **FFmpeg** + **GitHub Actions**.

## Capabilities
- **1080p (1920×1080)**, **2K (2560×1440)**, and **Shorts/Reels (1080×1920)** native compositions
- Up to **5 minutes (300s)** per render with automatic FFmpeg H.264 High Profile mastering (`yuv420p`, `+faststart`, optional EBU R128 `loudnorm` audio + BGM ducking)
- Built-in reusable motion graphics library (`AnimatedBackground`, `MotionText`, `GlassCard`, `StatCounter`, `LowerThird`) with **Bengali + English** typography support and brand palettes (`studio`, `medispark`, `bloodArena`)
- **Zero-touch Cloud Render**: Updating `render-queue.json` and pushing to `main` automatically renders the video on GitHub Actions and publishes a downloadable `.mp4` + thumbnail in **GitHub Releases** and **Actions Artifacts**

## Project Structure
```text
src/
  index.ts                 # Remotion entry point
  Root.tsx                 # Registered compositions (1080p, 2K, Shorts)
  theme.ts                 # Resolution presets, scale helpers, brand palettes
  components/              # Reusable motion graphics components
  compositions/            # Core showcase & template compositions
  projects/                # Dedicated folders for each custom video project
public/assets/             # Logos, voiceovers, BGM tracks, footage
scripts/
  render.mjs               # Unified Remotion + FFmpeg mastering pipeline
  ffmpeg-tools.mjs         # Fast FFmpeg CLI (trim, concat, mix-audio, upscale-2k)
render-queue.json          # Push changes here to auto-trigger cloud 1080p/2K render
.github/workflows/
  render-video.yml         # Automated GitHub Actions 1080p/2K cloud renderer
```

## Quick Commands
```bash
npm run typecheck          # Verify TypeScript
npm run studio             # Open Remotion Studio preview
npm run render:preview     # Fast 720p preview render
npm run render:1080p       # Full 1080p render + FFmpeg mastering
npm run render:2k          # Full 2K (2560x1440) render + FFmpeg mastering
```

## Raw Video Upload (URL / Google Drive)
Import large raw videos or audio (up to **2 GB** per file) directly from **Google Drive** or any **direct URL** into the `raw-clips` GitHub Release—without storing heavy binaries in Git:

1. **GitHub Actions UI (Recommended):** Go to **Actions → Upload / Import Raw Video → Run workflow**, paste your Google Drive share link (*Anyone with the link*) or direct URL, set the filename (e.g. `shot-01.mp4`), and run.
2. **Batch Queue (`upload-queue.json`):** Add one or more `{ "url", "name", "dest" }` entries to `upload-queue.json` and push to `main`.

Imported files are automatically uploaded to the `raw-clips` Release and registered in `assets-manifest.json`, so `Render Video` downloads them into `public/assets/` before rendering.
