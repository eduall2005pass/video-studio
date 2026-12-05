#!/usr/bin/env node
/**
 * Large Raw Asset Fetcher for GitHub Actions & Local Runs
 * Fetches raw videos/audio (up to 2 GB each) from GitHub Releases or direct URLs
 * into public/assets/ right before Remotion + FFmpeg rendering.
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

const manifestPath = path.resolve(args.manifest || 'assets-manifest.json');
const force = args.force === 'true';

if (!fs.existsSync(manifestPath)) {
  console.log('No assets-manifest.json found; skipping large asset download.');
  process.exit(0);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const assets = Array.isArray(manifest.assets) ? manifest.assets : [];

if (assets.length === 0) {
  console.log('assets-manifest.json has 0 entries; skipping large asset download.');
  process.exit(0);
}

console.log(`Fetching ${assets.length} external asset(s) from ${path.basename(manifestPath)}...`);

for (const item of assets) {
  if (!item.dest) {
    throw new Error(`Asset entry missing "dest": ${JSON.stringify(item)}`);
  }

  const destPath = path.resolve('public/assets', item.dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (fs.existsSync(destPath) && !force) {
    console.log(`[SKIP] Already exists: public/assets/${item.dest}`);
    continue;
  }

  if (item.type === 'github-release') {
    const tag = item.tag || 'raw-clips';
    const pattern = item.asset;
    if (!pattern) {
      throw new Error(`github-release entry missing "asset" filename: ${JSON.stringify(item)}`);
    }
    const tmpDir = fs.mkdtempSync(path.join(path.dirname(destPath), '.ghdl-'));
    try {
      const ghArgs = ['release', 'download', tag, '--pattern', pattern, '--dir', tmpDir, '--clobber'];
      if (item.repo) {
        ghArgs.push('--repo', item.repo);
      }
      console.log(`[GH-RELEASE] Downloading "${pattern}" from tag "${tag}"...`);
      execFileSync('gh', ghArgs, { stdio: 'inherit' });

      const downloaded = fs.readdirSync(tmpDir)[0];
      if (!downloaded) {
        throw new Error(`No file downloaded for pattern "${pattern}" in release "${tag}"`);
      }
      fs.renameSync(path.join(tmpDir, downloaded), destPath);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } else if (item.type === 'url') {
    if (!item.url) {
      throw new Error(`url entry missing "url": ${JSON.stringify(item)}`);
    }
    console.log(`[URL] Downloading -> public/assets/${item.dest}`);
    execFileSync('curl', ['-fSL', '--retry', '3', '-o', destPath, item.url], {
      stdio: 'inherit',
    });
  } else {
    throw new Error(`Unsupported asset type "${item.type}". Use "github-release" or "url".`);
  }

  const stat = fs.statSync(destPath);
  const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);
  console.log(`[OK] public/assets/${item.dest} (${sizeMB} MB)`);
}
