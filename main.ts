// The World Today — Thursday 3 December 2026 (make.fun news-image-20261203).
// The entry image is rendered from design.html with a headless browser and kept
// beside this file as entry.png. At grading time this program copies that PNG
// to /output/entry.png. Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Revision: after copying, report any gate limit the image is past (byte size,
// pixel dimensions read from the PNG header) so a local run surfaces a refusal
// before submission. The copy happens either way; the gate has the final say.

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const sourceImage = join(here, 'entry.png');
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const destination = join(outputDir, 'entry.png');

const MAX_BYTES = 1_048_576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

if (!existsSync(sourceImage)) {
  console.error('main.ts: entry.png is missing beside main.ts; render design.html first.');
  process.exit(1);
}

copyFileSync(sourceImage, destination);

const bytes = statSync(sourceImage).size;
const head = readFileSync(sourceImage).subarray(0, 24);
const isPng =
  head.length >= 24 &&
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47 &&
  String.fromCharCode(...head.subarray(12, 16)) === 'IHDR';
const width = isPng ? head.readUInt32BE(16) : null;
const height = isPng ? head.readUInt32BE(20) : null;

const problems: string[] = [];
if (bytes > MAX_BYTES) problems.push(`picture cap: entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
if (!isPng) problems.push('picture: entry.png is not a PNG whose size can be read');
else if (width !== null && height !== null && (width > MAX_WIDTH || height > MAX_HEIGHT)) {
  problems.push(`picture cap: entry.png is ${width}x${height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
}

if (problems.length > 0) {
  console.error(`main.ts: copied entry.png (${bytes} bytes), but the gate refuses it:`);
  for (const problem of problems) console.error(`  ${problem}`);
} else {
  console.log(`main.ts: copied entry.png (${bytes} bytes, ${width}x${height} pixels) to ${destination}`);
}
