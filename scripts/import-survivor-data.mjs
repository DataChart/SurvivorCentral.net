#!/usr/bin/env node
/**
 * Imports Survivor (US) challenge data from the survivoR project
 * (https://github.com/doehm/survivoR, MIT license) and writes the
 * trimmed JSON files the site is built from:
 *
 *   src/data/seasons.json
 *   src/data/challenges.json
 *
 * Usage:
 *   npm run import:data                 # download the latest JSON from GitHub
 *   npm run import:data -- --source DIR # use local copies of the JSON files
 *
 * Re-run it each season to pick up new episodes.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyPuzzle, challengeFlags } from './lib/classify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data');
const RAW = 'https://raw.githubusercontent.com/doehm/survivoR/master/dev/json';
const FILES = ['season_summary', 'challenge_description', 'challenge_results'];

const args = process.argv.slice(2);
const sourceIdx = args.indexOf('--source');
const sourceDir = sourceIdx >= 0 ? path.resolve(args[sourceIdx + 1]) : null;

async function load(name) {
  if (sourceDir) return JSON.parse(await readFile(path.join(sourceDir, `${name}.json`), 'utf8'));
  const url = `${RAW}/${name}.json`;
  process.stdout.write(`Downloading ${url} ... `);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const json = await res.json();
  console.log('ok');
  return json;
}

const [seasonRows, descRows, resultRows] = await Promise.all(FILES.map(load));
const us = (r) => r.version === 'US';

const seasons = seasonRows
  .filter(us)
  .map((s) => ({
    season: s.season,
    name: s.season_name,
    location: s.location,
    country: s.country,
    premiered: s.premiered ?? null,
    ended: s.ended ?? null,
    filmingStarted: s.filming_started ?? null,
    filmingEnded: s.filming_ended ?? null,
    castSize: s.n_cast ?? null,
    tribeSetup: s.tribe_setup ?? null,
  }))
  .sort((a, b) => a.season - b.season);

// Winners per challenge: tribes for tribal outcomes, castaways for team, duel and individual ones
// (team challenges are usually played after the merge, inside one tribe).
const winners = new Map();
const outcomes = new Map();
for (const r of resultRows) {
  if (!us(r)) continue;
  const key = `${r.season}-${r.challenge_id}`;
  if (!outcomes.has(key)) outcomes.set(key, new Set());
  if (r.outcome_type) outcomes.get(key).add(r.outcome_type);
  if (r.result !== 'Won') continue;
  if (!winners.has(key)) winners.set(key, { tribes: new Set(), castaways: new Set() });
  const w = winners.get(key);
  if (r.outcome_type === 'Tribal') {
    if (r.tribe) w.tribes.add(r.tribe);
  } else if (r.castaway) {
    w.castaways.add(r.castaway);
  }
}

const challenges = descRows
  .filter(us)
  .map((c) => {
    const key = `${c.season}-${c.challenge_id}`;
    const w = winners.get(key);
    return {
      slug: `s${c.season}-c${c.challenge_id}`,
      season: c.season,
      episode: c.episode,
      challengeId: c.challenge_id,
      name: c.name,
      recurringName: c.recurring_name ?? null,
      type: c.challenge_type,
      outcome: [...(outcomes.get(key) ?? [])].sort(),
      description: c.description ?? '',
      flags: challengeFlags(c),
      puzzleTypes: c.puzzle ? classifyPuzzle(c) : [],
      winners: w ? { tribes: [...w.tribes].sort(), castaways: [...w.castaways].sort() } : { tribes: [], castaways: [] },
    };
  })
  .sort((a, b) => a.season - b.season || a.episode - b.episode || a.challengeId - b.challengeId);

await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, 'seasons.json'), JSON.stringify(seasons, null, 1) + '\n');
await writeFile(path.join(OUT, 'challenges.json'), JSON.stringify(challenges) + '\n');

const puzzles = challenges.filter((c) => c.puzzleTypes.length);
const count = (t) => puzzles.filter((p) => p.puzzleTypes.includes(t)).length;
console.log(
  `Wrote ${seasons.length} seasons, ${challenges.length} challenges, ${puzzles.length} puzzle challenges ` +
    `(slide ${count('slide')}, word ${count('word')}, 3D ${count('3d')}, lock ${count('lock')}, memory ${count('memory')}).`,
);
