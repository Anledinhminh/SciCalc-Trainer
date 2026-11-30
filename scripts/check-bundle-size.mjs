import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CANDIDATE_ASSET_DIRS = [
  path.resolve(process.cwd(), '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets', 'assets'),
  path.resolve(process.cwd(), 'dist', 'assets'),
];

const DIST_ASSETS = CANDIDATE_ASSET_DIRS.find((dir) => fs.existsSync(dir)) ?? CANDIDATE_ASSET_DIRS[1];

// Gzip budgets in KiB
const BUDGETS = [
  { prefix: 'index-', ext: '.js', maxGzipKiB: 100 },
  { prefix: 'data-problems-', ext: '.js', maxGzipKiB: 35 },
  { prefix: 'vendor-react-', ext: '.js', maxGzipKiB: 65 },
  { prefix: 'vendor-katex-', ext: '.js', maxGzipKiB: 90 },
  { prefix: 'vendor-math-', ext: '.js', maxGzipKiB: 45 },
  { prefix: 'vendor-dist-', ext: '.js', maxGzipKiB: 35 },
  { prefix: 'index-', ext: '.css', maxGzipKiB: 25 },
];

if (!fs.existsSync(DIST_ASSETS)) {
  console.error('dist/assets not found. Run `npm run build` first.');
  process.exit(1);
}

const files = fs
  .readdirSync(DIST_ASSETS)
  .filter((f) => f.endsWith('.js') || f.endsWith('.css'))
  .sort();

const rows = files.map((file) => {
  const buf = fs.readFileSync(path.join(DIST_ASSETS, file));
  const gz = zlib.gzipSync(buf, { level: 9 });
  const rawKiB = buf.length / 1024;
  const gzipKiB = gz.length / 1024;
  const matched = BUDGETS.find((b) => file.startsWith(b.prefix) && file.endsWith(b.ext));
  const over = matched ? gzipKiB > matched.maxGzipKiB : false;
  return { file, rawKiB, gzipKiB, budget: matched?.maxGzipKiB ?? null, over };
});

console.log('\nBundle Size Audit (dist/assets):');
console.log('---------------------------------------------------------------------');
console.log(`${'File'.padEnd(36)} ${'Raw (KiB)'.padStart(10)} ${'Gzip (KiB)'.padStart(11)} ${'Budget'.padStart(10)}`);
console.log('---------------------------------------------------------------------');
for (const r of rows) {
  const budgetStr = r.budget ? `${r.budget} KiB` : 'async';
  const flag = r.over ? '  [EXCEEDED]' : '';
  console.log(
    `${r.file.padEnd(36)} ${r.rawKiB.toFixed(2).padStart(10)} ${r.gzipKiB.toFixed(2).padStart(11)} ${budgetStr.padStart(10)}${flag}`
  );
}
console.log('---------------------------------------------------------------------\n');

if (process.env.GITHUB_STEP_SUMMARY) {
  const md = [
    '### Bundle Size Audit (`dist/assets`)',
    '',
    '| Asset | Raw (KiB) | Gzip (KiB) | Budget | Status |',
    '| :--- | ---: | ---: | ---: | :---: |',
    ...rows.map(
      (r) =>
        `| \`${r.file}\` | ${r.rawKiB.toFixed(2)} | **${r.gzipKiB.toFixed(2)}** | ${r.budget ? `${r.budget} KiB` : 'async'} | ${r.over ? '❌' : '✅'} |`
    ),
    '',
  ].join('\n');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
}

const failures = rows.filter((r) => r.over);
if (failures.length > 0) {
  console.error(
    `Bundle budget exceeded for: ${failures.map((f) => `${f.file} (${f.gzipKiB.toFixed(1)} > ${f.budget} KiB)`).join(', ')}`
  );
  process.exit(1);
}
