// SaleSleuth — Black Friday Deal Finder: hand-in program.
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes output/dossier.json with buildDossier from
// vendor/makefun-frontend.ts, exactly as the bounty kit requires.
//
// Runs on Node 22 with the standard library only. The output directory
// comes from MAKEFUN_OUTPUT_DIR (default "/output"). The directory
// itself is never deleted: on the grader it is a volume mount point,
// so only its existing contents are cleared before the fresh copy.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the output directory when it is missing (a no-op when it
// already exists), then clear only what is inside it. Removing the
// directory itself would fail on the grader, where /output is a volume
// mount point, so each child is removed on its own and the directory
// stays put. A stale local run is still fully wiped this way.
mkdirSync(outputDir, { recursive: true });
for (const child of readdirSync(outputDir)) {
  rmSync(join(outputDir, child), { recursive: true, force: true });
}

// Hand in the site and its screenshots, then build the dossier from
// what was just copied so dossier.json matches the handed-in files.
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`SaleSleuth handed in to ${outputDir}`);
