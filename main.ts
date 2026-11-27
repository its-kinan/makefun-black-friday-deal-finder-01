// Bargain Friday — make.fun black-friday-deal-finder-01 entry (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, ES modules, no build step,
// every deal in its own data file, nothing loaded over the network. This program hands it
// in: it copies app/ and screenshots/ into the output directory and writes dossier.json
// with the vendored make.fun library, which the scorer rebuilds and compares byte for byte.
// Keep vendor/makefun-frontend.ts exactly as the kit shipped it.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dest, name);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else cpSync(from, to);
  }
}

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

// Refuse to hand in a site the gate would refuse, instead of shipping it silently.
const appFiles = countFiles(join(repoRoot, "app"));
if (appFiles > 993) throw new Error("app/ holds " + appFiles + " files, over the 993 cap");
const shotDir = join(repoRoot, "screenshots");
const shots = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => !f.startsWith(".")) : [];
if (shots.length < 3 || shots.length > 4) throw new Error("screenshots/ must hold 3 or 4 images, found " + shots.length);

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, "app"), join(outputDir, "app"));
copyTree(shotDir, join(outputDir, "screenshots"));

writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
