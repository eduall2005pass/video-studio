#!/usr/bin/env node
/**
 * Raw Video / Audio Importer (Google Drive & Direct URLs -> GitHub Releases)
 *
 * Downloads large media files (up to 2 GB each) from Google Drive share links
 * or direct HTTP(S) URLs, validates them with ffprobe, uploads them to a GitHub
 * Release (default tag: "raw-clips"), and registers them in assets-manifest.json.
 *
 * Usage (single):
 *   node scripts/import-video.mjs \
 *     --url="https://drive.google.com/file/d/.../view" \
 *     --name="shot-01.mp4" \
 *     --dest="raw/shot-01.mp4" \
 *     --tag="raw-clips" \
 *     --register=true \
 *     --overwrite=true
 *
 * Usage (batch queue):
 *   node scripts/import-video.mjs --queue=upload-queue.json
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MAX_RELEASE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GiB GitHub Release asset limit

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const clean = arg.replace(/^--/, '');
    const idx = clean.indexOf('=');
    if (idx === -1) return [clean, 'true'];
    return [clean.slice(0, idx), clean.slice(idx + 1)];
  })
);

function sanitizeFilename(name) {
  const base = path.basename(String(name || '').trim());
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!cleaned) {
    throw new Error(`Invalid asset filename: "${name}"`);
  }
  return cleaned;
}

function normalizeUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!/^https?:\/\//i.test(url)) {
    throw new Error(`URL must start with http:// or https:// -> "${url}"`);
  }
  // Convert Dropbox preview links (?dl=0) to direct download (?dl=1)
  if (/dropbox\.com\//i.test(url)) {
    if (/[?&]dl=0\b/.test(url)) {
      return url.replace(/([?&])dl=0\b/, '$1dl=1');
    }
    if (!/[?&]dl=1\b/.test(url)) {
      return url + (url.includes('?') ? '&dl=1' : '?dl=1');
    }
  }
  return url;
}

function isGoogleDriveUrl(url) {
  return /(^https?:\/\/)?(drive|docs)\.google\.com\//i.test(url);
}

function downloadFile(url, outFile) {
  if (isGoogleDriveUrl(url)) {
    console.log(`[GDRIVE] Downloading via gdown -> ${path.basename(outFile)}`);
    execFileSync('gdown', ['--fuzzy', url, '-O', outFile], { stdio: 'inherit' });
  } else {
    console.log(`[HTTP] Downloading via curl -> ${path.basename(outFile)}`);
    execFileSync(
      'curl',
      ['-fSL', '--retry', '3', '--retry-delay', '2', '-o', outFile, url],
      { stdio: 'inherit' }
    );
  }

  if (!fs.existsSync(outFile)) {
    throw new Error(`Download failed: output file not created (${outFile})`);
  }

  const stat = fs.statSync(outFile);
  if (stat.size === 0) {
    throw new Error('Downloaded file is 0 bytes.');
  }
  if (stat.size > MAX_RELEASE_BYTES) {
    const gb = (stat.size / (1024 ** 3)).toFixed(2);
    throw new Error(`File is ${gb} GB, which exceeds GitHub Releases 2 GB per-asset limit.`);
  }

  // Guard against accidentally downloading an HTML login/error page
  const fd = fs.openSync(outFile, 'r');
  const buf = Buffer.alloc(512);
  const bytesRead = fs.readSync(fd, buf, 0, 512, 0);
  fs.closeSync(fd);
  const head = buf.slice(0, bytesRead).toString('utf8').trimStart().toLowerCase();
  if (head.startsWith('<!doctype html') || head.startsWith('<html')) {
    throw new Error(
      'Downloaded an HTML page instead of a media file. If using Google Drive, set sharing to "Anyone with the link".'
    );
  }

  return stat.size;
}

function probeMedia(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        filePath,
      ],
      { encoding: 'utf8' }
    );
    const info = JSON.parse(out);
    const vStream = (info.streams || []).find((s) => s.codec_type === 'video');
    const aStream = (info.streams || []).find((s) => s.codec_type === 'audio');
    const durationSec = info.format?.duration ? Number(info.format.duration) : null;
    return {
      duration: durationSec ? `${durationSec.toFixed(1)}s` : 'n/a',
      resolution: vStream ? `${vStream.width}x${vStream.height}` : (aStream ? 'audio-only' : 'unknown'),
      codec: vStream?.codec_name || aStream?.codec_name || 'unknown',
    };
  } catch {
    return { duration: 'n/a', resolution: 'unknown', codec: 'unknown' };
  }
}

function ensureRelease(tag) {
  try {
    execFileSync('gh', ['release', 'view', tag], { stdio: 'ignore' });
  } catch {
    console.log(`[RELEASE] Creating release "${tag}"...`);
    execFileSync(
      'gh',
      [
        'release', 'create', tag,
        '--title', tag === 'raw-clips' ? 'Raw Video Clips & Assets' : `Assets: ${tag}`,
        '--notes', 'Automated storage release for raw video/audio assets used by Video Studio.',
      ],
      { stdio: 'inherit' }
    );
  }
}

function uploadToRelease(tag, filePath, overwrite) {
  ensureRelease(tag);
  const ghArgs = ['release', 'upload', tag, filePath];
  if (overwrite) ghArgs.push('--clobber');
  console.log(`[UPLOAD] Uploading "${path.basename(filePath)}" to release "${tag}"...`);
  execFileSync('gh', ghArgs, { stdio: 'inherit' });
}

function registerInManifest(manifestPath, entry) {
  let manifest = {
    $comment:
      "Add large raw videos/audio here (up to 2GB each) so GitHub Actions downloads them into public/assets/ before rendering. Supported types: 'github-release' (tag, asset, dest) and 'url' (url, dest).",
    assets: [],
  };
  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!Array.isArray(manifest.assets)) manifest.assets = [];
  }

  const idx = manifest.assets.findIndex(
    (a) =>
      a.dest === entry.dest ||
      (a.type === 'github-release' && a.tag === entry.tag && a.asset === entry.asset)
  );
  if (idx >= 0) {
    manifest.assets[idx] = entry;
  } else {
    manifest.assets.push(entry);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`[MANIFEST] Registered public/assets/${entry.dest} in ${path.basename(manifestPath)}`);
}

function appendSummary(rows) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath || rows.length === 0) return;

  const lines = [
    '## Raw Video Import Summary',
    '',
    '| Asset | Size | Media Info | Release Tag | Render Path |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| \`${r.asset}\` | ${r.sizeMB} MB | ${r.resolution} · ${r.duration} · ${r.codec} | \`${r.tag}\` | \`public/assets/${r.dest}\` |`
    ),
    '',
  ];
  fs.appendFileSync(summaryPath, lines.join('\n'), 'utf8');
}

function processItem(item, manifestPath) {
  const url = normalizeUrl(item.url);
  const assetName = sanitizeFilename(item.name);
  const dest = (item.dest && String(item.dest).trim()) || `raw/${assetName}`;
  const tag = (item.tag && String(item.tag).trim()) || 'raw-clips';
  const shouldRegister = item.register !== false;
  const overwrite = item.overwrite !== false;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vs-import-'));
  const outFile = path.join(tmpDir, assetName);

  try {
    const sizeBytes = downloadFile(url, outFile);
    const sizeMB = (sizeBytes / (1024 * 1024)).toFixed(2);
    const meta = probeMedia(outFile);
    console.log(`[OK] Downloaded ${assetName} (${sizeMB} MB | ${meta.resolution} | ${meta.duration} | ${meta.codec})`);

    uploadToRelease(tag, outFile, overwrite);

    if (shouldRegister) {
      registerInManifest(manifestPath, {
        type: 'github-release',
        tag,
        asset: assetName,
        dest,
      });
    }

    return {
      asset: assetName,
      sizeMB,
      tag,
      dest,
      ...meta,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const manifestPath = path.resolve(args.manifest || 'assets-manifest.json');
  const results = [];

  if (args.queue) {
    const queuePath = path.resolve(args.queue);
    if (!fs.existsSync(queuePath)) {
      console.log(`Queue file not found: ${queuePath}`);
      process.exit(0);
    }
    const queue = JSON.parse(fs.readFileSync(queuePath, 'utf8'));
    const items = Array.isArray(queue.items) ? queue.items : [];
    const pending = items.filter((it) => it && it.url && it.name && it.imported !== true);

    if (pending.length === 0) {
      console.log('No pending items in upload-queue.json; nothing to import.');
      process.exit(0);
    }

    console.log(`Importing ${pending.length} pending item(s) from ${path.basename(queuePath)}...`);
    for (const item of pending) {
      const res = processItem(item, manifestPath);
      item.imported = true;
      item.importedAt = new Date().toISOString();
      results.push(res);
    }

    fs.writeFileSync(queuePath, JSON.stringify(queue, null, 2) + '\n', 'utf8');
  } else {
    if (!args.url || !args.name) {
      console.error('Usage: node scripts/import-video.mjs --url=<URL> --name=<filename.mp4> [--dest=raw/file.mp4] [--tag=raw-clips]');
      process.exit(1);
    }
    const res = processItem(
      {
        url: args.url,
        name: args.name,
        dest: args.dest || '',
        tag: args.tag || 'raw-clips',
        register: args.register !== 'false',
        overwrite: args.overwrite !== 'false',
      },
      manifestPath
    );
    results.push(res);
  }

  appendSummary(results);
  console.log(`\nDone! Imported ${results.length} file(s).`);
}

main();
