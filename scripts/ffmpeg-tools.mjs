#!/usr/bin/env node
/**
 * FFmpeg Pro Utility Toolkit for fast video editing operations:
 *   node scripts/ffmpeg-tools.mjs info <input.mp4>
 *   node scripts/ffmpeg-tools.mjs trim <input.mp4> <startSec> <durationSec> <output.mp4>
 *   node scripts/ffmpeg-tools.mjs concat <output.mp4> <clip1.mp4> <clip2.mp4> ...
 *   node scripts/ffmpeg-tools.mjs mix-audio <video.mp4> <audio.mp3> <output.mp4> [volume=0.25]
 *   node scripts/ffmpeg-tools.mjs upscale-2k <input.mp4> <output.mp4>
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [cmd, ...rest] = process.argv.slice(2);

function run(bin, args) {
  execFileSync(bin, args, { stdio: 'inherit' });
}

switch (cmd) {
  case 'info': {
    const [input] = rest;
    if (!input) throw new Error('Usage: info <input.mp4>');
    run('ffprobe', ['-hide_banner', '-show_format', '-show_streams', input]);
    break;
  }
  case 'trim': {
    const [input, start, duration, output] = rest;
    if (!output) throw new Error('Usage: trim <input.mp4> <startSec> <durationSec> <output.mp4>');
    run('ffmpeg', [
      '-y',
      '-ss',
      start,
      '-i',
      input,
      '-t',
      duration,
      '-c:v',
      'libx264',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      output,
    ]);
    break;
  }
  case 'concat': {
    const [output, ...clips] = rest;
    if (clips.length < 2) throw new Error('Usage: concat <output.mp4> <clip1> <clip2> ...');
    const listFile = path.join(os.tmpdir(), `ffconcat_${Date.now()}.txt`);
    fs.writeFileSync(
      listFile,
      clips.map((c) => `file '${path.resolve(c).replace(/'/g, "'\\''")}'`).join('\n')
    );
    try {
      run('ffmpeg', [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        listFile,
        '-c:v',
        'libx264',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        output,
      ]);
    } finally {
      fs.rmSync(listFile, { force: true });
    }
    break;
  }
  case 'mix-audio': {
    const [video, audio, output, vol = '0.25'] = rest;
    if (!output) throw new Error('Usage: mix-audio <video.mp4> <audio.mp3> <output.mp4> [vol]');
    run('ffmpeg', [
      '-y',
      '-i',
      video,
      '-stream_loop',
      '-1',
      '-i',
      audio,
      '-filter_complex',
      `[1:a]volume=${vol}[bgm]`,
      '-map',
      '0:v',
      '-map',
      '[bgm]',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-shortest',
      '-movflags',
      '+faststart',
      output,
    ]);
    break;
  }
  case 'upscale-2k': {
    const [input, output] = rest;
    if (!output) throw new Error('Usage: upscale-2k <input.mp4> <output.mp4>');
    run('ffmpeg', [
      '-y',
      '-i',
      input,
      '-vf',
      'scale=2560:1440:flags=lanczos',
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'copy',
      '-movflags',
      '+faststart',
      output,
    ]);
    break;
  }
  default:
    console.log(
      'Commands: info | trim | concat | mix-audio | upscale-2k\nExample: node scripts/ffmpeg-tools.mjs info out/video.mp4'
    );
}
