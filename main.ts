// UNDELIVERED — a roguelike deckbuilder about the last courier of the
// Bureau of Misfiled Tomorrows. This program hands the entry in: it copies
// the static game (game/) and its screenshots (screenshots/) beside this
// file into /output, then writes /output/dossier.json with the vendored
// make.fun library so the judge can read the game. Node 22, standard
// library only, no network.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: dossier text budget, at most four
// screenshots of 256 KiB each, and game/ file-count and size ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`UNDELIVERED handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
  } catch (err) {
    if (err instanceof DossierError) {
      // A local run is where a refusal can still be read and fixed; the
      // grader keeps its own output, so say exactly which cap was crossed.
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntry();
writeDossier();
