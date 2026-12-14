// Shared helpers for turning survivoR rows into site records.

// Flags worth showing as filter chips, with display labels.
export const FLAG_LABELS = {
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

export function challengeFlags(row) {
  return Object.keys(FLAG_LABELS).filter((k) => row[k] === true);
}

const THREE_D =
  /\b(cube|cubes|pyramid|three-dimensional|3-?d|sphere|stack(?:ed)? (?:the )?(?:cubes|crates|blocks)|block puzzle|compass rose)\b/i;

/**
 * Puzzle sub-types used by the wiki filters. A puzzle can have more than one.
 * 'slide' | 'word' | '3d' | 'lock' | 'memory' | 'other'
 */
export function classifyPuzzle(row) {
  const types = [];
  const text = row.description ?? '';
  if (row.puzzle_slide) types.push('slide');
  if (row.puzzle_word) types.push('word');
  if (THREE_D.test(text)) types.push('3d');
  if (row.obstacle_combination_lock) types.push('lock');
  if (row.memory) types.push('memory');
  if (!types.length) types.push('other');
  return types;
}
