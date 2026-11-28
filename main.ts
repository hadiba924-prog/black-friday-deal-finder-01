// SaleSleuth — hand-in program for the black-friday-deal-finder-01 bounty.
// Node 22, standard library only.
//
// What it does: takes the static site in this directory's app/ folder and
// the screenshots in screenshots/, copies both into the output directory,
// and writes output/dossier.json — the summary the make.fun judge reads —
// using the vendored make.fun frontend library. Nothing else is produced.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Without MAKEFUN_OUTPUT_DIR it writes to /output, the grader's directory.)

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The directory this file lives in — app/ and screenshots/ sit beside it.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));

// The grader reads /output; local runs can point elsewhere with the env var.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps from the scorer's reference gate: at most 4 screenshots, none over
// 256 KiB; app/ at most 993 files/dirs and 16 MiB; dossier text at most 160 KiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyTree(sourceDir, targetDir) {
  if (!existsSync(sourceDir)) return;
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

function build() {
  // Start from a clean output directory so stale files never ship.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  copyTree(join(repoRoot, "app"), join(outputDir, "app"));
  copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

  const dossier = buildDossier(outputDir, DOSSIER_LIMITS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  console.log(`SaleSleuth entry written to ${outputDir}`);
}

build();
