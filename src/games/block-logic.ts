// Sliding block (Klotski-style) rules. Blocks are rectangles on a grid;
// a block moves one cell at a time into free space. The puzzle is solved
// when the target block's top-left corner reaches the exit cell.

export interface Block { id: string; x: number; y: number; w: number; h: number }
export interface BlockPuzzle { cols: number; rows: number; target: string; exit: { x: number; y: number }; blocks: Block[] }
export type Direction = 'up' | 'down' | 'left' | 'right';

const DELTAS: Record<Direction, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function occupancy(p: BlockPuzzle, blocks: Block[] = p.blocks): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: p.rows }, () => Array(p.cols).fill(null));
  for (const b of blocks)
    for (let y = b.y; y < b.y + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        if (y < 0 || x < 0 || y >= p.rows || x >= p.cols) throw new Error(`Block ${b.id} is off the board`);
        if (grid[y][x]) throw new Error(`Blocks ${grid[y][x]} and ${b.id} overlap`);
        grid[y][x] = b.id;
      }
  return grid;
}

export function canMove(p: BlockPuzzle, blocks: Block[], id: string, dir: Direction): boolean {
  const b = blocks.find((k) => k.id === id);
  if (!b) return false;
  const [dx, dy] = DELTAS[dir];
  const nx = b.x + dx, ny = b.y + dy;
  if (nx < 0 || ny < 0 || nx + b.w > p.cols || ny + b.h > p.rows) return false;
  const grid = occupancy(p, blocks);
  for (let y = ny; y < ny + b.h; y++)
    for (let x = nx; x < nx + b.w; x++) if (grid[y][x] && grid[y][x] !== id) return false;
  return true;
}

export function moveBlock(p: BlockPuzzle, blocks: Block[], id: string, dir: Direction): Block[] | null {
  if (!canMove(p, blocks, id, dir)) return null;
  const [dx, dy] = DELTAS[dir];
  return blocks.map((b) => (b.id === id ? { ...b, x: b.x + dx, y: b.y + dy } : b));
}

export function isSolved(p: BlockPuzzle, blocks: Block[]): boolean {
  const t = blocks.find((b) => b.id === p.target);
  return !!t && t.x === p.exit.x && t.y === p.exit.y;
}

/** Shape-based key: blocks of the same size are interchangeable. */
function stateKey(p: BlockPuzzle, blocks: Block[]): string {
  return blocks
    .map((b) => (b.id === p.target ? 'T' : `${b.w}x${b.h}`) + `@${b.x},${b.y}`)
    .sort()
    .join('|');
}

/** Breadth-first search for the fewest single-cell moves. Returns -1 if unsolvable. */
export function solveMoves(p: BlockPuzzle, limit = 500000): number {
  const dirs: Direction[] = ['up', 'down', 'left', 'right'];
  let frontier: Block[][] = [p.blocks];
  const seen = new Set([stateKey(p, p.blocks)]);
  for (let depth = 0; frontier.length; depth++) {
    const next: Block[][] = [];
    for (const blocks of frontier) {
      if (isSolved(p, blocks)) return depth;
      for (const b of blocks)
        for (const d of dirs) {
          const moved = moveBlock(p, blocks, b.id, d);
          if (!moved) continue;
          const key = stateKey(p, moved);
          if (seen.has(key)) continue;
          seen.add(key);
          if (seen.size > limit) return -1;
          next.push(moved);
        }
    }
    frontier = next;
  }
  return -1;
}
