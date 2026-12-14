# SurvivorCentral.net

An **unofficial** fan hub for the TV show Survivor, with three parts:

1. **Puzzle and challenge wiki**: every Survivor (US) challenge from the open [survivoR](https://github.com/doehm/survivoR) dataset (1,160 challenges, 356 with a puzzle stage, seasons 1 to 51), with season pages, challenge pages, filters, recurring challenges and site search. Puzzles are tagged slide, word, 3D, combination lock, memory or other.
2. **Puzzle training**: playable sliding tile, sliding block (Klotski-style) and word puzzles in the browser, each linked to the challenge it comes from, with a timer, move counter, hints, personal bests and a daily puzzle.
3. **Fiji guide**: filming islands, culture and etiquette, plants and food, ocean and fish safety, weather and travel, written as education with safety and land-permission warnings.

It follows the MVP design doc (Astro static site, JSON data in Git, Pagefind search, original art only).

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:4321 (search is not available in dev)
npm run build        # static site in dist/, plus the search index
npm run preview      # serve the built site, search included
npm test             # game logic and data tests
npm run check        # type check
```

## Project layout

| Path | What it is |
| --- | --- |
| `src/data/challenges.json`, `seasons.json` | Generated from survivoR. Do not edit by hand; re-run the import. |
| `src/data/games.json` | Training puzzle configs. Adding a puzzle is a JSON entry, not new code. |
| `src/data/fiji-species.json` | Plant cards for the Fiji guide. |
| `src/games/` | Game rules (`*-logic.ts`, tested) and the browser UI (`ui.ts`). |
| `src/pages/wiki/` | Wiki pages: seasons, challenges, puzzles, recurring. |
| `src/pages/training/` | Training area, daily puzzle, strategy guides. |
| `src/pages/fiji/` | Fiji guide. Articles are Markdown files. |
| `scripts/import-survivor-data.mjs` | Downloads survivoR JSON and writes the trimmed data files. |

### Update the challenge data

```bash
npm run import:data
```

Run it after new episodes air; survivoR usually updates during the season.

### Add a practice puzzle

Add an entry to `src/data/games.json`. `challenge` must be a challenge slug (`s<season>-c<challenge id>`, the last part of a challenge page URL).

```json
{ "id": "word-example", "game": "word", "title": "Word puzzle: EXAMPLE", "challenge": "s46-c3", "answer": "EXAMPLE", "difficulty": "Easy", "parSeconds": 60 }
```

- `slide`: add `size` (3 to 5) and `art` (`sunset`, `reef` or `palms`). Scrambles are made from legal moves, so they are always solvable.
- `block`: add `cols`, `rows`, `target`, `exit` and `blocks`. `npm test` checks every board is solvable.
- `word`: add `answer`. Spaces and punctuation stay fixed.

## Deploy

The site is fully static, so any static host works.

- **GitHub Pages:** the included workflow (`.github/workflows/ci.yml`) tests and builds every pull request, and deploys `main` once Pages is turned on under **Settings > Pages > Source: GitHub Actions**. GitHub Pages on a private repository needs a paid GitHub plan; otherwise make the repo public or use one of the hosts below. The base path is set automatically, so the site works at `https://<user>.github.io/SurvivorCentral.net/` and on a custom domain.
- **Cloudflare Pages, Netlify or Vercel:** build command `npm run build`, output folder `dist`.

To build for a sub-path yourself: `BASE_PATH=/SurvivorCentral.net/ npm run build`.

## Content and legal rules

These come from the project's discovery and legal research. They are guardrails, not legal advice.

- Label the site as an **unofficial fan site** everywhere (header and footer already do). No CBS logos, show fonts, torch imagery or likenesses.
- **No screenshots, footage or press photos.** Every puzzle page uses an original diagram; practice games use original art and layouts.
- **No ads, merchandise or affiliate links** at launch.
- Challenge data is MIT licensed from survivoR (see `src/data/LICENSE-survivoR.md`). Text copied or adapted from Fandom or Wikipedia must be marked with attribution and the CC BY-SA license.
- Fiji content is **education, not survival instructions**: keep the land-permission and safety warnings, cite sources, and have a Fijian or botanical reviewer sign off before launch. Each Fiji page shows its reviewer status.
- Before opening user uploads or edits, register a DMCA agent and fill in the placeholder on the takedown page.

## What is sample or placeholder

- Puzzle sub-types such as "3D" are tagged from description text and need a manual pass.
- Fiji articles are first drafts, marked "Not yet reviewed".
- The takedown page has a placeholder for the DMCA agent's contact details.
- Practice puzzles cover 13 boards; the rest of the slide and word puzzles in the catalog can be added as JSON entries.

## Credits

Challenge and season data: [survivoR](https://github.com/doehm/survivoR) by Daniel Oehm and contributors (MIT). Built with [Astro](https://astro.build/) and [Pagefind](https://pagefind.app/).
