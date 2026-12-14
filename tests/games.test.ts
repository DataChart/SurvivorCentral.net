import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as slide from '../src/games/slide-logic.ts';
import * as block from '../src/games/block-logic.ts';
import * as word from '../src/games/word-logic.ts';

const games = JSON.parse(readFileSync(new URL('../src/data/games.json', import.meta.url), 'utf8'));
const challenges = JSON.parse(readFileSync(new URL('../src/data/challenges.json', import.meta.url), 'utf8'));
const slugs = new Set(challenges.map((c: { slug: string }) => c.slug));

test('slide scrambles are solvable, unsolved and deterministic', () => {
  for (const size of [3, 4, 5]) {
    for (const seed of ['a', 'b', '2026-12-13']) {
      const b = slide.scramble(size, seed);
      assert.equal(b.length, size * size);
      assert.ok(slide.isSolvable(b, size), `size ${size} seed ${seed}`);
      assert.ok(!slide.isSolved(b));
      assert.deepEqual(b, slide.scramble(size, seed));
    }
  }
});

test('slide moves push a whole row or column', () => {
  const solved = slide.solvedBoard(3); // 1 2 3 / 4 5 6 / 7 8 0
  const moved = slide.moveTile(solved, 6, 3); // tile 7 at bottom-left pushes 7 and 8 right
  assert.deepEqual(moved, [1, 2, 3, 4, 5, 6, 0, 7, 8]);
  assert.equal(slide.moveTile(solved, 0, 3), null); // not in line with the gap
  assert.deepEqual(slide.moveByDirection(moved!, 3, 'left'), [1, 2, 3, 4, 5, 6, 7, 0, 8]);
});

test('every sliding block board is valid and solvable', () => {
  for (const g of games.filter((x: { game: string }) => x.game === 'block')) {
    block.occupancy(g); // throws on overlap
    const n = block.solveMoves(g);
    assert.ok(n > 0, `${g.id} should be solvable`);
  }
});

test('word scramble keeps the same letters and is not already solved', () => {
  for (const g of games.filter((x: { game: string }) => x.game === 'word')) {
    const s = word.scrambleLetters(g.answer, g.id);
    assert.deepEqual([...s].sort(), word.letters(g.answer).sort());
    assert.notEqual(s.join(''), word.letters(g.answer).join(''));
    assert.ok(word.isCorrect(g.answer, word.letters(g.answer)));
  }
});

test('every game links to a real challenge in the data', () => {
  for (const g of games) assert.ok(slugs.has(g.challenge), `${g.id} -> ${g.challenge}`);
});
