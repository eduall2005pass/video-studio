# Video Studio

Remotion 4.0 + FFmpeg + GitHub Actions cloud video rendering pipeline for **1080p Full HD**, **2K QHD**, and **9:16 Reels/Shorts** (up to 5 minutes).

## Compositions

| Composition ID | Resolution | Aspect Ratio | FPS |
| --- | --- | --- | --- |
| `MainVideo` | 1920 × 1080 (Full HD) | 16:9 | 30 |
| `MainVideo2K` | 2560 × 1440 (2K QHD) | 16:9 | 30 |
| `ShortsVideo` | 1080 × 1920 (Reels/Shorts) | 9:16 | 30 |

## Cloud Rendering (GitHub Actions)

1. Go to **Actions → Render Video**.
2. Click **Run workflow**.
3. Choose the composition (`MainVideo`, `MainVideo2K`, or `ShortsVideo`) and optional CRF / JSON props.
4. Download the rendered `.mp4` from the workflow **Artifacts** (or enable **Publish GitHub Release**).

## Local Commands

```bash
npm install
npm run dev           # Open Remotion Studio preview
npm run render:1080p  # Render MainVideo (1080p)
npm run render:2k     # Render MainVideo2K (2560x1440)
npm run render:shorts # Render ShortsVideo (9:16)
```
