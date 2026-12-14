// Sliding tile puzzle rules. The board is a flat array of length size*size;
// tile values 1..n-1 and 0 for the empty space. Solved = 1,2,...,n-1,0.
import { createRng, randomInt } from './rng.ts';

export type SlideBoard = number[];

export function solvedBoard(size: number): SlideBoard {
  const n = size * size;
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? 0 : i + 1));
}

export function isSolved(board: SlideBoard): boolean {
  const n = board.length;
  for (let i = 0; i < n - 1; i++) if (board[i] !== i + 1) return false;
  return board[n - 1] === 0;
}

export function neighbors(index: number, size: number): number[] {
  const r = Math.floor(index / size);
  const c = index % size;
  const out: number[] = [];
  if (r > 0) out.push(index - size);
  if (r < size - 1) out.push(index + size);
  if (c > 0) out.push(index - 1);
  if (c < size - 1) out.push(index + 1);
  return out;
}

/**
 * Moves the tile at `index` toward the empty space. Like the real thing,
 * a tile in the same row or column as the gap pushes every tile between
 * them. Returns the new board, or null if the move is not legal.
 */
export function moveTile(board: SlideBoard, index: number, size: number): SlideBoard | null {
  const empty = board.indexOf(0);
  if (index === empty) return null;
  const er = Math.floor(empty / size), ec = empty % size;
  const r = Math.floor(index / size), c = index % size;
  if (r !== er && c !== ec) return null;
  const next = board.slice();
  const step = r === er ? (c < ec ? -1 : 1) : c === ec ? (r < er ? -size : size) : 0;
  let gap = empty;
  while (gap !== index) {
    const from = gap + step;
    next[gap] = next[from];
    next[from] = 0;
    gap = from;
  }
  return next;
}

/** Arrow-key style move: slide the tile that is on `direction` side of the gap into it. */
export function moveByDirection(board: SlideBoard, size: number, direction: 'up' | 'down' | 'left' | 'right'): SlideBoard | null {
  const empty = board.indexOf(0);
  const r = Math.floor(empty / size), c = empty % size;
  // "up" means a tile moves up, so the tile below the gap moves.
  const map = { up: [r + 1, c], down: [r - 1, c], left: [r, c + 1], right: [r, c - 1] } as const;
  const [tr, tc] = map[direction];
  if (tr < 0 || tc < 0 || tr >= size || tc >= size) return null;
  return moveTile(board, tr * size + tc, size);
}

/** Counts inversions to decide whether a board can be solved. */
export function isSolvable(board: SlideBoard, size: number): boolean {
  const tiles = board.filter((v) => v !== 0);
  let inversions = 0;
  for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) if (tiles[i] > tiles[j]) inversions++;
  if (size % 2 === 1) return inversions % 2 === 0;
  const emptyRowFromBottom = size - Math.floor(board.indexOf(0) / size);
  return (inversions + emptyRowFromBottom) % 2 === 1;
}

/**
 * Scrambles by making random legal moves from the solved board, so the
 * result is always solvable. The same seed always gives the same board.
 */
export function scramble(size: number, seed: number | string, moves = size * size * 40): SlideBoard {
  const rng = createRng(seed);
  let board = solvedBoard(size);
  let prev = -1;
  for (let i = 0; i < moves; i++) {
    const empty = board.indexOf(0);
    const options = neighbors(empty, size).filter((n) => n !== prev);
    const pick = options[randomInt(rng, options.length)];
    board = moveTile(board, pick, size)!;
    prev = empty;
  }
  if (isSolved(board)) return scramble(size, `${seed}-again`, moves);
  return board;
}
