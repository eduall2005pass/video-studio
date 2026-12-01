#!/usr/bin/env node
/**
 * Unified Remotion + FFmpeg Render & Mastering Pipeline
 * Supports 720p (fast preview), 1080p (Full HD), and 2K (2560x1440) up to 5 minutes.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const clean = arg.replace(/^--/, '');
    const [k, ...rest] = clean.split('=');
    return [k, rest.length ? rest.join('=') : 'true'];
  })
);

const composition = args.composition || 'StudioShowcase-1080p';
const resolution = (args.resolution || '1080p').toLowerCase();
const crf = args.crf || (resolution === '2k' ? '16' : '18');
const propsPath = args.props || '';
const bgmPath = args.bgm || '';
const bgmVolume = args.bgmVolume || '0.18';
const skipMastering = args.skipMastering === 'true';
const outDir = path.resolve(args.outDir || 'out');

fs.mkdirSync(outDir, { recursive: true });

const safeName = composition.replace(/[^a-zA-Z0-9_-]/g, '_');
const rawFile = path.join(outDir, `${safeName}_${resolution}_raw.mp4`);
const finalFile = path.join(outDir, `${safeName}_${resolution}.mp4`);
const thumbFile = path.join(outDir, `${safeName}_${resolution}_thumb.jpg`);

const scaleMap = {
  '720p': '1280:720',
  '1080p': '1920:1080',
  '2k': '2560:1440',
  shorts: '1080:1920',
};

const customBrowser = process.env.REMOTION_BROWSER_EXECUTABLE;

const remotionArgs = [
  'remotion',
  'render',
  'src/index.ts',
  composition,
  rawFile,
  '--codec=h264',
  '--pixel-format=yuv420p',
  `--crf=${crf}`,
];

if (resolution === '720p') {
  remotionArgs.push('--scale=0.6667');
}

if (propsPath && fs.existsSync(propsPath)) {
  remotionArgs.push(`--props=${propsPath}`);
}

if (args.concurrency) {
  remotionArgs.push(`--concurrency=${args.concurrency}`);
}

if (customBrowser && fs.existsSync(customBrowser)) {
  remotionArgs.push(`--browser-executable=${customBrowser}`);
}

console.log(`\n[1/3] Rendering Remotion composition: ${composition} (${resolution}, CRF ${crf})`);
if (customBrowser) {
  console.log(`      Using custom browser: ${customBrowser}`);
}

execFileSync('npx', remotionArgs, { stdio: 'inherit' });

// Verify duration <= 300s (5 minutes max)
const durationStr = execFileSync(
  'ffprobe',
  [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    rawFile,
  ],
  { encoding: 'utf8' }
).trim();

const durationSec = parseFloat(durationStr || '0');
console.log(`\n      Rendered raw clip duration: ${durationSec.toFixed(2)}s`);

if (durationSec > 305 && args.allowLong !== 'true') {
  console.warn(`      WARNING: Duration (${durationSec.toFixed(1)}s) exceeds 5-minute target!`);
}

// Check if raw file has an audio stream
const hasAudio =
  execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-select_streams',
      'a',
      '-show_entries',
      'stream=codec_type',
      '-of',
      'csv=p=0',
      rawFile,
    ],
    { encoding: 'utf8' }
  ).trim().length > 0;

if (skipMastering) {
  fs.renameSync(rawFile, finalFile);
} else {
  console.log(`\n[2/3] FFmpeg Mastering pass (H.264 High, faststart, audio polish)...`);
  const ffmpegArgs = ['-y', '-i', rawFile];

  const hasBgm = Boolean(bgmPath && fs.existsSync(bgmPath));
  if (hasBgm) {
    ffmpegArgs.push('-stream_loop', '-1', '-i', bgmPath);
  }

  const targetScale = scaleMap[resolution];
  const vfFilters = [];
  if (targetScale && resolution !== '720p') {
    vfFilters.push(
      `scale=${targetScale}:force_original_aspect_ratio=decrease,pad=${targetScale}:(ow-iw)/2:(oh-ih)/2:black`
    );
  }

  if (vfFilters.length > 0) {
    ffmpegArgs.push('-vf', vfFilters.join(','));
  }

  ffmpegArgs.push(
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-preset',
    resolution === '720p' ? 'veryfast' : 'medium',
    '-crf',
    crf,
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart'
  );

  if (hasBgm && hasAudio) {
    ffmpegArgs.push(
      '-filter_complex',
      `[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a0];[1:a]volume=${bgmVolume}[a1];[a0][a1]amix=inputs=2:duration=first:dropout_transition=2[aout]`,
      '-map',
      '0:v',
      '-map',
      '[aout]',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-shortest'
    );
  } else if (hasBgm) {
    ffmpegArgs.push(
      '-filter_complex',
      `[1:a]volume=${bgmVolume},afade=t=out:st=${Math.max(0, durationSec - 2).toFixed(2)}:d=2[aout]`,
      '-map',
      '0:v',
      '-map',
      '[aout]',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-shortest'
    );
  } else if (hasAudio) {
    ffmpegArgs.push('-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k');
  } else {
    ffmpegArgs.push('-an');
  }

  ffmpegArgs.push(finalFile);
  execFileSync('ffmpeg', ffmpegArgs, { stdio: 'inherit' });
  fs.rmSync(rawFile, { force: true });
}

console.log(`\n[3/3] Generating poster thumbnail & verifying final output...`);
const thumbTime = Math.min(2.0, Math.max(0.2, durationSec * 0.25)).toFixed(2);
execFileSync(
  'ffmpeg',
  ['-y', '-ss', thumbTime, '-i', finalFile, '-vframes', '1', '-q:v', '2', thumbFile],
  { stdio: 'inherit' }
);

const probeJson = execFileSync(
  'ffprobe',
  [
    '-v',
    'error',
    '-show_entries',
    'stream=codec_name,width,height,r_frame_rate:format=duration,size,bit_rate',
    '-of',
    'json',
    finalFile,
  ],
  { encoding: 'utf8' }
);

const meta = JSON.parse(probeJson);
const videoStream = (meta.streams || []).find((s) => s.width && s.height) || {};
const sizeMB = ((Number(meta.format?.size || 0)) / (1024 * 1024)).toFixed(2);

console.log(`\n=== RENDER COMPLETE ===`);
console.log(`Output:     ${finalFile}`);
console.log(`Thumbnail:  ${thumbFile}`);
console.log(`Resolution: ${videoStream.width}x${videoStream.height} (${videoStream.codec_name})`);
console.log(`Duration:   ${Number(meta.format?.duration || 0).toFixed(2)}s`);
console.log(`File Size:  ${sizeMB} MB`);
