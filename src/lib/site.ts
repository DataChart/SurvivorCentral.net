import challengesData from '../data/challenges.json';
import seasonsData from '../data/seasons.json';
import gamesData from '../data/games.json';

export interface Challenge {
  slug: string;
  season: number;
  episode: number;
  challengeId: number;
  name: string;
  recurringName: string | null;
  type: string;
  outcome: string[];
  description: string;
  flags: string[];
  puzzleTypes: PuzzleType[];
  winners: { tribes: string[]; castaways: string[] };
}
export interface Season {
  season: number;
  name: string;
  location: string;
  country: string;
  premiered: string | null;
  ended: string | null;
  filmingStarted: string | null;
  filmingEnded: string | null;
  castSize: number | null;
  tribeSetup: string | null;
}
export interface GameConfig {
  id: string;
  game: 'slide' | 'block' | 'word';
  title: string;
  challenge: string;
  difficulty: string;
  parSeconds: number;
  note?: string;
  [key: string]: unknown;
}
export type PuzzleType = 'slide' | 'word' | '3d' | 'lock' | 'memory' | 'other';

export const challenges = challengesData as Challenge[];
export const seasons = seasonsData as Season[];
export const games = gamesData as GameConfig[];

export const SITE_NAME = 'SurvivorCentral.net';
export const LATEST_SEASON = Math.max(...seasons.map((s) => s.season));

export const PUZZLE_TYPE_LABELS: Record<PuzzleType, string> = {
  slide: 'Slide',
  word: 'Word',
  '3d': '3D',
  lock: 'Combination lock',
  memory: 'Memory',
  other: 'Other (jigsaw, table maze and more)',
};

export const GAME_LABELS = { slide: 'Sliding tiles', block: 'Sliding blocks', word: 'Word puzzle' } as const;

export const FLAG_LABELS: Record<string, string> = {
  puzzle: 'Puzzle',
  puzzle_slide: 'Slide puzzle',
  puzzle_word: 'Word puzzle',
  memory: 'Memory',
  obstacle_combination_lock: 'Combination lock',
  endurance: 'Endurance',
  balance: 'Balance',
  precision: 'Precision',
  water: 'Water',
  water_swim: 'Swimming',
  race: 'Race',
  strength: 'Strength',
  fire: 'Fire',
  food: 'Food',
  knowledge: 'Knowledge',
  maze: 'Maze',
  mud: 'Mud',
  obstacle_blindfolded: 'Blindfolded',
};

/** Prefixes a site path with the configured base (needed for GitHub Pages project sites). */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}

export const seasonByNumber = new Map(seasons.map((s) => [s.season, s]));
export const challengeBySlug = new Map(challenges.map((c) => [c.slug, c]));

export function seasonTitle(n: number): string {
  const s = seasonByNumber.get(n);
  return s ? s.name.replace(/^Survivor:\s*/, '') : `Season ${n}`;
}

export function challengeLabel(c: Challenge): string {
  return `Season ${c.season}, Episode ${c.episode}`;
}

export function gamesForChallenge(slug: string): GameConfig[] {
  return games.filter((g) => g.challenge === slug);
}

export function isFiji(n: number): boolean {
  return seasonByNumber.get(n)?.country === 'Fiji';
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function formatDate(iso: string | null): string {
  if (!iso) return 'Unknown';
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
